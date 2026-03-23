#!/usr/bin/env node

/**
 * 文章清理和标签重新分配脚本
 * 功能：
 * 1. 删除测试文章（标题包含"doc1 title"等测试内容）
 * 2. 根据文章标题和现有标签重新为所有文章分配更合理的标签
 */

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

// 全局变量
let authToken = '';
let userId = 0;
let allTags = [];
let allArticles = [];
let deletedCount = 0;
let retaggedCount = 0;
let errorCount = 0;

// 登录获取认证token
async function login() {
  try {
    console.log('🔐 正在登录...');
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);

    if (response.data.code === 200) {
      authToken = response.data.data.token;
      userId = response.data.data.userId;
      api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      console.log('✅ 登录成功，用户ID:', userId);
      return true;
    } else {
      console.error('❌ 登录失败:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ 登录出错:', error.message);
    return false;
  }
}

// 获取所有标签
async function getAllTags() {
  try {
    console.log('📋 正在获取标签列表...');
    const response = await api.get('/article/tags');
    
    if (response.data.code === 200) {
      allTags = response.data.data;
      console.log(`✅ 获取到 ${allTags.length} 个标签`);
      return true;
    } else {
      console.error('❌ 获取标签失败:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ 获取标签出错:', error.message);
    return false;
  }
}

// 获取所有文章
async function getAllArticles() {
  try {
    console.log('📚 正在获取所有文章...');
    let pageNum = 1;
    const pageSize = 50;
    let allArticlesList = [];
    
    while (true) {
      const response = await api.get(`/article/list?pageNum=${pageNum}&pageSize=${pageSize}`);
      
      if (response.data.code === 200) {
        const articles = response.data.data.list || [];
        if (articles.length === 0) break;
        
        allArticlesList = allArticlesList.concat(articles);
        console.log(`   已获取第 ${pageNum} 页，共 ${articles.length} 篇文章`);
        
        if (articles.length < pageSize) break;
        pageNum++;
      } else {
        console.error('❌ 获取文章失败:', response.data.message);
        break;
      }
    }
    
    allArticles = allArticlesList;
    console.log(`✅ 总共获取到 ${allArticles.length} 篇文章`);
    return true;
  } catch (error) {
    console.error('❌ 获取文章出错:', error.message);
    return false;
  }
}

// 判断是否为测试文章
function isTestArticle(title) {
  const testPatterns = [
    /^doc\d+\s+title$/i,
    /^test\s+article$/i,
    /^测试文章$/i,
    /^sample\s+article$/i,
    /^示例文章$/i,
    /^demo\s+article$/i,
    /^演示文章$/i,
    /^temp\s+article$/i,
    /^临时文章$/i
  ];
  
  return testPatterns.some(pattern => pattern.test(title.trim()));
}

// 删除测试文章
async function deleteTestArticles() {
  console.log('\n🗑️ 开始清理测试文章...');
  console.log('=====================================');
  
  const testArticles = allArticles.filter(article => 
    isTestArticle(article.articleInfo.title)
  );
  
  console.log(`📊 发现 ${testArticles.length} 篇测试文章需要删除`);
  
  if (testArticles.length === 0) {
    console.log('✅ 没有发现测试文章，跳过删除步骤');
    return;
  }
  
  for (let i = 0; i < testArticles.length; i++) {
    const article = testArticles[i];
    console.log(`\n[${i + 1}/${testArticles.length}] 删除测试文章: ${article.articleInfo.title}`);
    
    try {
      const response = await api.post(`/article/delete?userId=${userId}&articleId=${article.articleInfo.articleId}`);
      
      if (response.data.code === 200) {
        console.log('  ✅ 删除成功');
        deletedCount++;
      } else {
        console.log('  ❌ 删除失败:', response.data.message);
        errorCount++;
      }
    } catch (error) {
      console.log('  ❌ 删除出错:', error.message);
      errorCount++;
    }
    
    // 删除间延迟
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log(`\n📊 测试文章删除完成: 成功 ${deletedCount} 篇，失败 ${errorCount} 篇`);
}

// 使用AI为文章推荐合适的标签
async function recommendTagsForArticle(article) {
  const title = article.articleInfo.title;
  const content = article.content || '';
  const currentTags = article.tags || [];
  
  const prompt = `请为以下文章推荐3-5个最合适的标签。

文章标题: ${title}
文章内容摘要: ${content.substring(0, 500)}...

现有标签: ${currentTags.map(tag => tag.tagName).join(', ')}

请从以下可用标签中选择最合适的3-5个标签（用逗号分隔）:
${allTags.map(tag => `- ${tag.tagName}`).join('\n')}

要求：
1. 标签必须从上述列表中选择
2. 选择3-5个最相关的标签
3. 优先选择与文章内容最匹配的标签
4. 避免选择过于宽泛的标签（如"基础"、"编程"等）
5. 只输出标签名称，用逗号分隔

推荐标签:`;

  try {
    const response = await axios.post(DEEPSEEK_API_URL, {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的内容标签推荐专家，擅长根据文章标题和内容为文章推荐最合适的标签。请只从提供的标签列表中选择，不要创造新标签。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 200
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      }
    });

    if (response.data.choices && response.data.choices[0]) {
      const recommendedTags = response.data.choices[0].message.content.trim();
      const tagNames = recommendedTags.split(',').map(name => name.trim()).filter(name => name);
      
      // 验证标签是否存在于可用标签列表中
      const validTags = tagNames.filter(tagName => 
        allTags.some(tag => tag.tagName === tagName)
      );
      
      return validTags;
    } else {
      throw new Error('API响应格式异常');
    }
  } catch (error) {
    console.error(`    ❌ 标签推荐失败:`, error.message);
    return [];
  }
}

// 更新文章标签
async function updateArticleTags(article, newTagNames) {
  try {
    // 根据标签名称找到标签ID
    const tagIds = newTagNames.map(tagName => {
      const tag = allTags.find(t => t.tagName === tagName);
      return tag ? tag.tagId : null;
    }).filter(id => id !== null);
    
    if (tagIds.length === 0) {
      console.log('    ⚠️ 没有找到有效的标签ID，跳过更新');
      return false;
    }
    
    const updateData = {
      articleId: article.articleInfo.articleId,
      title: article.articleInfo.title,
      editorType: article.articleInfo.editorType,
      content: article.content,
      tags: tagIds
    };
    
    const response = await api.post(`/article/update?userId=${userId}`, updateData);
    
    if (response.data.code === 200) {
      console.log(`    ✅ 标签更新成功: ${newTagNames.join(', ')}`);
      return true;
    } else {
      console.log(`    ❌ 标签更新失败:`, response.data.message);
      return false;
    }
  } catch (error) {
    console.log(`    ❌ 标签更新出错:`, error.message);
    return false;
  }
}

// 处理单个文章（用于并发处理）
async function processSingleArticle(article, index, total) {
  console.log(`\n[${index + 1}/${total}] 处理文章: ${article.articleInfo.title}`);
  
  try {
    // 获取文章完整内容
    const detailResponse = await api.get(`/article/detail?articleId=${article.articleInfo.articleId}`);
    if (detailResponse.data.code === 200) {
      article.content = detailResponse.data.data.content;
    }
    
    // 推荐新标签
    console.log('    🤖 正在推荐新标签...');
    const recommendedTags = await recommendTagsForArticle(article);
    
    if (recommendedTags.length > 0) {
      console.log(`    📋 推荐标签: ${recommendedTags.join(', ')}`);
      
      // 更新文章标签
      const success = await updateArticleTags(article, recommendedTags);
      if (success) {
        console.log(`    ✅ 文章 ${index + 1} 处理成功`);
        return { success: true, article: article.articleInfo.title };
      } else {
        console.log(`    ❌ 文章 ${index + 1} 标签更新失败`);
        return { success: false, article: article.articleInfo.title, error: '标签更新失败' };
      }
    } else {
      console.log(`    ⚠️ 文章 ${index + 1} 没有推荐到合适的标签，跳过`);
      return { success: false, article: article.articleInfo.title, error: '没有推荐到合适的标签' };
    }
    
  } catch (error) {
    console.log(`    ❌ 文章 ${index + 1} 处理出错:`, error.message);
    return { success: false, article: article.articleInfo.title, error: error.message };
  }
}

// 并发处理文章批次
async function processBatch(articles, batchIndex, batchSize) {
  console.log(`\n🚀 处理批次 ${batchIndex + 1}: 文章 ${batchIndex * batchSize + 1}-${Math.min((batchIndex + 1) * batchSize, articles.length)}`);
  console.log('=====================================');
  
  // 创建并发任务
  const tasks = articles.map((article, index) => 
    processSingleArticle(article, batchIndex * batchSize + index, articles.length)
  );
  
  // 并发执行所有任务
  const results = await Promise.all(tasks);
  
  // 统计结果
  const batchSuccess = results.filter(r => r.success).length;
  const batchFail = results.filter(r => !r.success).length;
  
  retaggedCount += batchSuccess;
  errorCount += batchFail;
  
  console.log(`\n📊 批次 ${batchIndex + 1} 完成: 成功 ${batchSuccess} 篇，失败 ${batchFail} 篇`);
  console.log(`📈 总进度: 成功 ${retaggedCount} 篇，失败 ${errorCount} 篇`);
  
  return { success: batchSuccess, fail: batchFail };
}

// 重新分配文章标签（多线程版本）
async function retagArticles() {
  console.log('\n🏷️ 开始重新分配文章标签（多线程版本）...');
  console.log('=====================================');
  
  // 过滤掉测试文章
  const validArticles = allArticles.filter(article => 
    !isTestArticle(article.articleInfo.title)
  );
  
  console.log(`📊 需要重新分配标签的文章数量: ${validArticles.length}`);
  
  if (validArticles.length === 0) {
    console.log('✅ 没有需要重新分配标签的文章');
    return;
  }
  
  const batchSize = 20; // 每批处理20个文章
  const totalBatches = Math.ceil(validArticles.length / batchSize);
  
  console.log(`🔄 将分 ${totalBatches} 个批次处理，每批 ${batchSize} 篇文章`);
  
  const startTime = Date.now();
  
  // 分批处理
  for (let i = 0; i < totalBatches; i++) {
    const startIndex = i * batchSize;
    const endIndex = Math.min(startIndex + batchSize, validArticles.length);
    const batchArticles = validArticles.slice(startIndex, endIndex);
    
    await processBatch(batchArticles, i, batchSize);
    
    // 批次间延迟（避免API限制）
    if (i < totalBatches - 1) {
      console.log('\n⏳ 批次间延迟 2 秒...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log(`\n📊 标签重新分配完成: 成功 ${retaggedCount} 篇，失败 ${errorCount} 篇`);
  console.log(`⏱️ 总耗时: ${duration} 秒`);
  console.log(`⚡ 平均速度: ${(validArticles.length / (duration / 60)).toFixed(1)} 文章/分钟`);
}

// 主函数
async function main() {
  console.log('🧹 文章清理和标签重新分配脚本启动');
  console.log('=====================================');
  
  const startTime = Date.now();
  
  // 登录
  if (!(await login())) {
    console.error('❌ 登录失败，脚本终止');
    return;
  }
  
  // 获取标签
  if (!(await getAllTags())) {
    console.error('❌ 获取标签失败，脚本终止');
    return;
  }
  
  // 获取文章
  if (!(await getAllArticles())) {
    console.error('❌ 获取文章失败，脚本终止');
    return;
  }
  
  // 删除测试文章
  await deleteTestArticles();
  
  // 重新分配标签
  await retagArticles();
  
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log('\n🎉 文章清理和标签重新分配完成！');
  console.log('=====================================');
  console.log(`📊 处理统计:`);
  console.log(`   总文章数: ${allArticles.length}`);
  console.log(`   删除测试文章: ${deletedCount} 篇`);
  console.log(`   重新分配标签: ${retaggedCount} 篇`);
  console.log(`   处理失败: ${errorCount} 篇`);
  console.log(`   总耗时: ${duration} 秒`);
}

// 运行主函数
main().catch(error => {
  console.error('❌ 脚本执行出错:', error);
  process.exit(1);
});
