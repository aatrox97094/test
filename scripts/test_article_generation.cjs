const axios = require('axios');

// 配置信息
const BASE_URL = 'http://localhost:8080';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// 管理员认证信息
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

// 请求配置
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 登录获取认证token
async function login() {
  try {
    console.log('🔐 正在登录...');
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);

    if (response.data.code === 200) {
      const userId = response.data.data.userId;
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.data.token}`;
      console.log('✅ 登录成功，用户ID:', userId);
      return userId;
    } else {
      console.error('❌ 登录失败:', response.data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ 登录出错:', error.message);
    return null;
  }
}

// 获取标签
async function getAllTags() {
  try {
    console.log('📋 正在获取标签列表...');
    const response = await api.get('/article/tags');
    
    if (response.data.code === 200) {
      const tags = response.data.data.filter(tag => 
        tag.tagName !== 'Python' && tag.tagName !== '编程基础'
      );
      console.log(`✅ 获取到 ${tags.length} 个可用标签`);
      return tags;
    } else {
      console.error('❌ 获取标签失败:', response.data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ 获取标签出错:', error.message);
    return [];
  }
}

// 生成文章内容（流式输出）
async function generateArticleContent(nodeName, nodeDescription) {
  const prompt = `请为Python编程概念"${nodeName}"生成一篇详细的教程文章。

要求：
1. 文章标题要简洁明了，突出核心概念
2. 文章内容要详细实用，包含理论讲解和代码示例
3. 字数控制在2000字以内
4. 使用Markdown格式编写
5. 代码示例必须使用\`\`\`python代码块格式
6. 文章结构要清晰，包含引言、核心内容、实例演示、总结等部分
7. 内容要适合初学者理解，同时也要有深度

节点描述：${nodeDescription || '无描述'}

请生成一篇关于"${nodeName}"的教程文章。`;

  try {
    console.log('🤖 正在调用DeepSeek API生成文章内容...');
    console.log('📝 生成的内容（流式输出）:');
    console.log('=====================================');
    
    const response = await axios.post(DEEPSEEK_API_URL, {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的Python编程导师和技术写作专家，擅长为不同水平的学习者编写详细、实用的教程文章。请用中文回答，输出要详细且实用，使用Markdown格式。代码示例必须使用```python代码块格式。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 3000,
      stream: true  // 启用流式输出
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      responseType: 'stream'  // 设置响应类型为流
    });

    let fullContent = '';
    
    return new Promise((resolve, reject) => {
      response.data.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              console.log('\n=====================================');
              console.log('✅ 文章内容生成完成');
              resolve(fullContent);
              return;
            }
            
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices && parsed.choices[0] && parsed.choices[0].delta && parsed.choices[0].delta.content) {
                const content = parsed.choices[0].delta.content;
                process.stdout.write(content);  // 流式输出到控制台
                fullContent += content;
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      });
      
      response.data.on('error', (error) => {
        console.error('\n❌ 流式输出错误:', error.message);
        reject(error);
      });
      
      response.data.on('end', () => {
        if (fullContent) {
          console.log('\n=====================================');
          console.log('✅ 文章内容生成完成');
          resolve(fullContent);
        } else {
          reject(new Error('未接收到任何内容'));
        }
      });
    });
  } catch (error) {
    console.error('❌ 生成文章内容失败:', error.message);
    return null;
  }
}

// 选择标签
function selectTagsForNode(nodeName, nodeDescription, availableTags) {
  const nodeNameLower = nodeName.toLowerCase();
  const nodeDescLower = (nodeDescription || '').toLowerCase();
  
  // 根据节点名称和描述匹配相关标签
  const matchedTags = availableTags.filter(tag => {
    const tagName = tag.tagName.toLowerCase();
    return nodeNameLower.includes(tagName) || 
           tagName.includes(nodeNameLower) ||
           nodeDescLower.includes(tagName) ||
           tagName.includes(nodeDescLower);
  });
  
  // 如果匹配的标签少于2个，随机添加一些标签
  if (matchedTags.length < 2) {
    const remainingTags = availableTags.filter(tag => 
      !matchedTags.some(matched => matched.tagId === tag.tagId)
    );
    
    const randomCount = Math.min(2 - matchedTags.length, remainingTags.length);
    const randomTags = remainingTags
      .sort(() => 0.5 - Math.random())
      .slice(0, randomCount);
    
    matchedTags.push(...randomTags);
  }
  
  // 限制标签数量在2-4个之间
  return matchedTags.slice(0, Math.min(4, Math.max(2, matchedTags.length)));
}

// 创建文章
async function createArticle(nodeName, content, selectedTags, userId) {
  try {
    const articleData = {
      title: content.split('\n')[0].replace(/^#+\s*/, ''), // 提取标题
      content: content,
      editorType: 'markdown', // Markdown编辑器
      tags: selectedTags.map(tag => tag.tagId) // 标签ID数组
    };

    console.log('📝 正在创建文章...');
    console.log('   标题:', articleData.title);
    console.log('   标签:', selectedTags.map(t => t.tagName).join(', '));
    console.log('   内容长度:', content.length, '字符');

    const response = await api.post(`/article/create?userId=${userId}`, articleData);
    
    if (response.data.code === 200) {
      console.log('✅ 文章创建成功！');
      console.log('   文章ID:', response.data.data);
      return { articleId: response.data.data, title: articleData.title };
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    console.error('❌ 创建文章失败:', error.message);
    return null;
  }
}

// 主函数
async function main() {
  console.log('🧪 文章生成测试脚本');
  console.log('=====================================');
  
  // 登录
  const userId = await login();
  if (!userId) {
    console.error('❌ 登录失败，脚本终止');
    return;
  }
  
  // 获取标签
  const tags = await getAllTags();
  if (tags.length === 0) {
    console.error('❌ 获取标签失败，脚本终止');
    return;
  }
  
  // 测试节点
  const testNode = {
    name: 'Python列表',
    description: 'Python中的列表是一种有序、可变的数据结构，可以存储多个元素'
  };
  
  console.log(`\n🎯 测试节点: ${testNode.name}`);
  console.log(`📝 节点描述: ${testNode.description}`);
  
  // 生成文章内容
  const content = await generateArticleContent(testNode.name, testNode.description);
  if (!content) {
    console.error('❌ 文章内容生成失败');
    return;
  }
  
  console.log('\n📄 生成的文章内容预览:');
  console.log('=====================================');
  console.log(content.substring(0, 500) + '...');
  console.log('=====================================');
  
  // 选择标签
  const selectedTags = selectTagsForNode(testNode.name, testNode.description, tags);
  console.log(`\n🏷️ 选择的标签: ${selectedTags.map(t => t.tagName).join(', ')}`);
  
  // 创建文章
  const article = await createArticle(testNode.name, content, selectedTags, userId);
  if (article) {
    console.log('\n🎉 测试完成！文章已成功创建');
    console.log(`📖 文章标题: ${article.title}`);
    console.log(`🔗 文章ID: ${article.articleId}`);
  } else {
    console.log('\n❌ 测试失败，文章创建失败');
  }
}

// 运行测试
main().catch(error => {
  console.error('❌ 脚本执行出错:', error);
  process.exit(1);
});
