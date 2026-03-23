const axios = require('axios');

// 简单测试流式输出
async function testSimpleStreaming() {
  console.log('🧪 简单流式输出测试');
  console.log('=====================================');
  
  try {
    console.log('开始测试...');
    
    const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'user',
          content: '请简单介绍一下Python，大约100字。'
        }
      ],
      temperature: 0.7,
      max_tokens: 200,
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
    
    return new Promise((resolve) => {
      response.data.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              console.log('\n✅ 流式输出完成');
              console.log(`📊 总块数: ${chunkCount}`);
              console.log(`📝 总字符: ${fullContent.length}`);
              resolve();
              return;
            }
            
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices && parsed.choices[0] && parsed.choices[0].delta && parsed.choices[0].delta.content) {
                const content = parsed.choices[0].delta.content;
                process.stdout.write(content);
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
        console.log('\n✅ 流式输出完成');
        resolve();
      });
      
      response.data.on('error', (error) => {
        console.error('❌ 错误:', error);
        resolve();
      });
    });
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

testSimpleStreaming();
