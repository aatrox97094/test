const axios = require('axios');

// 测试智能建议功能
async function testSmartAdvice() {
  console.log('🧪 测试智能建议功能');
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
    
    // 2. 获取图谱列表
    console.log('\n2. 获取图谱列表...');
    const graphListResponse = await axios.get('http://localhost:8080/api/graph/list?user_id=1', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (graphListResponse.data.code !== 200) {
      console.error('图谱列表API响应:', graphListResponse.data);
      throw new Error(`获取图谱列表失败: ${graphListResponse.data.message}`);
    }
    
    const graphs = graphListResponse.data.data;
    console.log(`✅ 图谱列表获取成功，共 ${graphs.length} 个图谱`);
    graphs.forEach((graph, index) => {
      console.log(`   ${index + 1}. ${graph.name} (ID: ${graph.graph_id})`);
    });
    
    if (graphs.length === 0) {
      throw new Error('没有找到任何图谱');
    }
    
    // 选择第一个图谱
    const selectedGraph = graphs[0];
    console.log(`\n3. 选择图谱: ${selectedGraph.name} (ID: ${selectedGraph.graph_id})`);
    
    // 3. 获取图谱详情
    console.log('\n4. 获取图谱详情...');
    const graphResponse = await axios.get(`http://localhost:8080/api/graph/details?graph_id=${selectedGraph.graph_id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (graphResponse.data.code !== 200) {
      console.error('图谱详情API响应:', graphResponse.data);
      throw new Error(`获取图谱详情失败: ${graphResponse.data.message}`);
    }
    
    const graphData = graphResponse.data.data;
    console.log(`✅ 图谱信息获取成功: ${graphData.name}`);
    console.log(`   节点数量: ${graphData.nodes.length}`);
    console.log(`   关系数量: ${graphData.relationships.length}`);
    
    // 4. 选择一个节点进行测试
    const testNode = graphData.nodes[0];
    console.log(`\n5. 测试节点: ${testNode.name}`);
    
    // 5. 获取邻居节点
    const neighborIds = new Set();
    graphData.relationships.forEach(rel => {
      if (rel.parent_id === testNode.node_id) {
        neighborIds.add(rel.child_id);
      }
      if (rel.child_id === testNode.node_id) {
        neighborIds.add(rel.parent_id);
      }
    });
    
    const neighbors = graphData.nodes.filter(node => neighborIds.has(node.node_id));
    console.log(`   邻居节点数量: ${neighbors.length}`);
    neighbors.forEach(neighbor => {
      console.log(`   - ${neighbor.name}`);
    });
    
    // 6. 测试DeepSeek API调用
    console.log('\n6. 测试DeepSeek API调用...');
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

    const deepseekResponse = await axios.post('https://api.deepseek.com/v1/chat/completions', {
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
        max_tokens: 2000
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
      }
    });
    
    if (deepseekResponse.data.choices && deepseekResponse.data.choices[0]) {
      const advice = deepseekResponse.data.choices[0].message.content.trim();
      console.log('✅ DeepSeek API调用成功');
      console.log('\n📝 生成的学习建议:');
      console.log('-------------------------------------');
      console.log(advice);
      console.log('-------------------------------------');
    } else {
      throw new Error('DeepSeek API响应格式错误');
    }
    
    console.log('\n🎉 智能建议功能测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('API响应:', error.response.data);
    }
  }
}

// 运行测试
testSmartAdvice();
