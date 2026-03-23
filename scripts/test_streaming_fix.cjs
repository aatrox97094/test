const axios = require('axios');

// 测试流式输出修复
async function testStreamingFix() {
  console.log('🧪 测试流式输出修复');
  console.log('=====================================');
  
  try {
    console.log('1. 测试DeepSeek流式API调用...');
    
    const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的Python编程学习导师。'
        },
        {
          role: 'user',
          content: '请为Python基础学习生成简短的学习建议，包含标题、列表和代码示例。'
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
      stream: true
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
      },
      responseType: 'stream'
    });
    
    console.log('✅ API调用成功，开始接收流式数据...');
    console.log('=====================================');
    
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
                process.stdout.write(content); // 实时输出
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
      
      // 设置超时
      setTimeout(() => {
        console.log('\n⏰ 流式输出超时');
        resolve(fullContent);
      }, 30000);
    });
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('API响应状态:', error.response.status);
      console.error('API响应数据:', error.response.data);
    }
  }
}

// 运行测试
testStreamingFix();
