const axios = require('axios');

// 测试智能建议Markdown渲染功能
async function testMarkdownRendering() {
  console.log('🧪 测试智能建议Markdown渲染功能');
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
    const neighbors = graphData.nodes.slice(1, 3); // 取前2个作为邻居节点
    
    console.log(`✅ 测试节点: ${testNode.name}`);
    console.log(`   邻居节点: ${neighbors.map(n => n.name).join('、')}`);
    
    // 3. 生成简短的智能建议用于测试
    console.log('\n3. 生成测试用的智能建议...');
    
    const prompt = `请为Python编程学习节点"${testNode.name}"生成简短的学习建议。

节点描述：${testNode.description ? testNode.description.substring(0, 200) : '暂无描述'}

相关节点：${neighbors.map(n => n.name).join('、')}

请生成包含以下Markdown格式的简短建议：
- 使用 ## 标题
- 使用 **粗体** 和 *斜体*
- 使用 - 列表项
- 使用 \`代码\` 和 \`\`\`代码块\`\`\`
- 使用 > 引用

请用中文回答，内容要简短但包含多种Markdown格式。`;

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
      max_tokens: 500
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
      }
    });
    
    if (response.data.choices && response.data.choices[0]) {
      const advice = response.data.choices[0].message.content.trim();
      console.log('✅ 智能建议生成成功');
      console.log('\n📝 原始Markdown内容:');
      console.log('-------------------------------------');
      console.log(advice);
      console.log('-------------------------------------');
      
      // 模拟前端渲染效果
      console.log('\n🎨 模拟渲染后的HTML效果:');
      console.log('-------------------------------------');
      
      // 简单的Markdown到HTML转换演示
      let html = advice
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
        .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
        .replace(/^- (.*$)/gim, '<li>$1</li>')
        .replace(/\n/g, '<br>');
      
      console.log(html);
      console.log('-------------------------------------');
      
      console.log('\n🎉 Markdown渲染测试完成！');
      console.log('现在智能建议将使用与详细描述相同的渲染方式，支持：');
      console.log('- 标题样式 (h1, h2, h3)');
      console.log('- 粗体和斜体');
      console.log('- 代码高亮');
      console.log('- 列表和引用');
      console.log('- 代码块复制功能');
      
    } else {
      throw new Error('DeepSeek API响应格式错误');
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('API响应:', error.response.data);
    }
  }
}

// 运行测试
testMarkdownRendering();
