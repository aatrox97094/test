import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

// 核心知识点列表（选择最重要的进行文章生成）
const CORE_TOPICS = [
  'Python基础',
  '数据类型',
  '变量',
  '函数',
  '控制流',
  '数据结构',
  '面向对象编程 (OOP)',
  '异常处理',
  '文件I/O',
  '模块与包'
];

// 创建axios实例
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// 存储用户信息
let userId = null;

// 登录函数
async function login() {
  try {
    console.log('正在登录admin账户...');
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);
    
    if (response.data && response.data.data && response.data.data.userId) {
      userId = response.data.data.userId;
      console.log(`登录成功！用户ID: ${userId}`);
      return true;
    } else {
      console.error('登录失败：', response.data);
      return false;
    }
  } catch (error) {
    console.error('登录出错：', error.message);
    return false;
  }
}

// 获取所有标签
async function getAllTags() {
  try {
    const response = await api.get('/article/tags');
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error('获取标签失败:', error.message);
    return [];
  }
}

// 创建标签
async function createTag(tagName) {
  try {
    const response = await api.post(`/article/tags/create?tagName=${encodeURIComponent(tagName)}`);
    if (response.data && response.data.code === 200) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error(`创建标签失败 (${tagName}):`, error.message);
    return null;
  }
}

// 使用DeepSeek API生成文章内容
async function generateArticleContent(topicName) {
  try {
    const prompt = `请为Python编程概念"${topicName}"生成一篇完整的教程文章。

要求：
1. 使用Markdown格式，输出纯文本
2. 文章长度控制在2500-3500字
3. 内容要详细全面，适合初学者到中级学习者
4. 必须包含以下结构：
   - 文章标题（吸引人且准确）
   - 引言（介绍概念的重要性和应用场景）
   - 基本概念（详细解释）
   - 基本语法和用法
   - 多个代码示例（使用\`\`\`python代码块格式）
   - 实际应用场景和案例
   - 常见错误和注意事项
   - 进阶用法和技巧
   - 练习题和思考题
   - 总结和学习建议

请直接输出完整的Markdown格式文章内容，不要包含任何解释性文字：`;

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
      max_tokens: 4000
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      }
    });

    if (response.data && response.data.choices && response.data.choices[0]) {
      return response.data.choices[0].message.content.trim();
    } else {
      throw new Error('API响应格式错误');
    }
  } catch (error) {
    console.error(`生成文章内容失败 (${topicName}):`, error.message);
    return null;
  }
}

// 创建文章
async function createArticle(title, content, tagIds) {
  try {
    const response = await api.post(`/article/create?userId=${userId}`, {
      title: title,
      editorType: 'markdown',
      content: content,
      tags: tagIds
    });
    
    if (response.data && response.data.code === 200) {
      return response.data.data;
    } else {
      console.error(`创建文章失败:`, response.data);
      return null;
    }
  } catch (error) {
    console.error(`创建文章出错:`, error.message);
    return null;
  }
}

// 处理单个主题生成文章
async function processTopicArticle(topicName, index, total) {
  console.log(`\n[${index + 1}/${total}] 开始为主题生成文章: ${topicName}`);
  
  try {
    // 生成文章内容
    const articleContent = await generateArticleContent(topicName);
    
    if (!articleContent) {
      console.log(`❌ 主题 "${topicName}" 文章内容生成失败！`);
      return { success: false, topicName, error: '内容生成失败' };
    }
    
    console.log(`✅ 文章内容生成成功 (${articleContent.length} 字符)`);
    
    // 提取标题（从内容的第一行）
    const lines = articleContent.split('\n');
    const title = lines[0].replace(/^#\s*/, '') || `${topicName} - Python编程教程`;
    
    // 获取或创建相关标签
    const allTags = await getAllTags();
    const tagIds = [];
    
    // 为Python相关概念创建标签
    const tagNames = ['Python', '编程教程', '技术文章'];
    
    // 根据主题名称添加特定标签
    if (topicName.includes('基础') || topicName.includes('Python')) {
      tagNames.push('Python基础');
    }
    if (topicName.includes('数据')) {
      tagNames.push('数据类型');
    }
    if (topicName.includes('函数')) {
      tagNames.push('函数');
    }
    if (topicName.includes('面向对象') || topicName.includes('OOP')) {
      tagNames.push('面向对象编程');
    }
    if (topicName.includes('循环') || topicName.includes('控制')) {
      tagNames.push('控制流');
    }
    if (topicName.includes('异常')) {
      tagNames.push('异常处理');
    }
    if (topicName.includes('文件')) {
      tagNames.push('文件操作');
    }
    if (topicName.includes('模块')) {
      tagNames.push('模块与包');
    }
    
    // 处理标签
    for (const tagName of tagNames) {
      let tag = allTags.find(t => t.tagName === tagName);
      if (!tag) {
        console.log(`创建新标签: ${tagName}`);
        tag = await createTag(tagName);
        if (tag) {
          allTags.push(tag);
        }
      }
      if (tag) {
        tagIds.push(tag.tagId);
      }
    }
    
    // 创建文章
    const articleId = await createArticle(title, articleContent, tagIds);
    
    if (articleId) {
      console.log(`✅ 文章 "${title}" 创建成功！文章ID: ${articleId}`);
      return { success: true, topicName, articleId, title };
    } else {
      console.log(`❌ 文章 "${title}" 创建失败！`);
      return { success: false, topicName, error: '文章创建失败' };
    }
  } catch (error) {
    console.error(`处理主题 "${topicName}" 时出错:`, error.message);
    return { success: false, topicName, error: error.message };
  }
}

// 主函数
async function main() {
  console.log('🚀 开始为Python核心知识点生成教程文章...');
  console.log(`📚 将处理 ${CORE_TOPICS.length} 个核心主题`);
  console.log('=====================================');
  
  const startTime = Date.now();
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 处理每个主题
  const results = [];
  
  for (let i = 0; i < CORE_TOPICS.length; i++) {
    const topicName = CORE_TOPICS[i];
    const result = await processTopicArticle(topicName, i, CORE_TOPICS.length);
    results.push(result);
    
    // 添加延迟避免API请求过快
    if (i < CORE_TOPICS.length - 1) {
      console.log('等待2秒后处理下一个主题...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  // 3. 统计结果
  const endTime = Date.now();
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;
  const failedTopics = results.filter(r => !r.success);
  const createdArticles = results.filter(r => r.success);
  
  console.log('\n=====================================');
  console.log('🎉 所有主题处理完成！');
  console.log(`✅ 成功: ${successCount} 个主题`);
  console.log(`❌ 失败: ${failCount} 个主题`);
  console.log(`📊 总计: ${CORE_TOPICS.length} 个主题`);
  console.log(`⏱️  耗时: ${Math.round((endTime - startTime) / 1000)} 秒`);
  
  if (createdArticles.length > 0) {
    console.log('\n📝 创建的文章:');
    createdArticles.forEach(article => {
      console.log(`   - ${article.title} (主题: ${article.topicName})`);
    });
  }
  
  if (failedTopics.length > 0) {
    console.log('\n❌ 失败的主题:');
    failedTopics.forEach(topic => {
      console.log(`   - ${topic.topicName}: ${topic.error}`);
    });
  }
  
  console.log('\n✨ 建议检查失败的主题，可能需要手动处理。');
}

// 运行主函数
main().catch(console.error);
