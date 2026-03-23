const axios = require('axios');

// 测试流式输出智能建议功能
async function testStreamingAdvice() {
  console.log('🧪 测试流式输出智能建议功能');
  console.log('=====================================');
  
  try {
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginResponse = await axios.post('http://localhost:8080/user/login?userName=Admin&userPassword=123456');
    
    if (loginResponse.data.code !== 200) {
      throw new Error('登录失败');
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功');
    
    // 2. 获取图谱详情
    console.log('\n2. 获取图谱详情...');
    const graphResponse = await axios.get('http://localhost:8080/api/graph/details?graph_id=9', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (graphResponse.data.code !== 200) {
      throw new Error('获取图谱详情失败');
    }
    
    const graphData = graphResponse.data.data;
    const testNode = graphData.nodes[0];
    const neighbors = graphData.nodes.slice(1, 5); // 取前4个作为邻居节点
    
    console.log(`✅ 测试节点: ${testNode.name}`);
    console.log(`   邻居节点: ${neighbors.map(n => n.name).join('、')}`);
    
    // 3. 测试流式输出
    console.log('\n3. 开始流式输出测试...');
    console.log('=====================================');
    
    const prompt = `请为Python编程学习节点"${testNode.name}"生成详细的学习建议。

节点描述：${testNode.description ? testNode.description.substring(0, 300) : '暂无描述'}

相关节点：${neighbors.map(n => n.name).join('、')}

请生成500-800字的详细学习建议，包括以下内容：

## 学习路径规划
- 建议的学习顺序和步骤
- 每个阶段的学习重点
- 预计学习时间安排

## 核心知识点
- 必须掌握的核心概念
- 容易混淆的概念辨析
- 重要语法规则和最佳实践

## 学习难点与解决方案
- 常见的学习难点分析
- 针对性的解决策略
- 避免常见错误的方法

## 实践项目建议
- 适合的练习项目推荐
- 从简单到复杂的项目进阶
- 项目中的关键技能点

## 关联学习建议
- 与其他相关节点的学习顺序
- 前置知识要求
- 后续学习方向

## 学习资源推荐
- 推荐的学习材料
- 在线练习平台
- 社区和论坛资源

请用中文回答，语言要详细且实用，适合不同水平的学习者参考。`;

    const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的Python编程学习导师，擅长为学习者提供个性化的学习建议和指导。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
      stream: true
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
      },
      responseType: 'stream'
    });
    
    let fullContent = '';
    let chunkCount = 0;
    
    return new Promise((resolve, reject) => {
      response.data.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              console.log('\n=====================================');
              console.log('✅ 流式输出完成');
              console.log(`📊 总接收块数: ${chunkCount}`);
              console.log(`📝 总字符数: ${fullContent.length}`);
              resolve(fullContent);
              return;
            }
            
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices && parsed.choices[0] && parsed.choices[0].delta && parsed.choices[0].delta.content) {
                const content = parsed.choices[0].delta.content;
                process.stdout.write(content); // 实时输出到控制台
                fullContent += content;
                chunkCount++;
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      });
      
      response.data.on('end', () => {
        console.log('\n=====================================');
        console.log('✅ 流式输出完成');
        console.log(`📊 总接收块数: ${chunkCount}`);
        console.log(`📝 总字符数: ${fullContent.length}`);
        resolve(fullContent);
      });
      
      response.data.on('error', (error) => {
        console.error('❌ 流式输出错误:', error);
        reject(error);
      });
    });
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('API响应:', error.response.data);
    }
  }
}

// 运行测试
testStreamingAdvice();
