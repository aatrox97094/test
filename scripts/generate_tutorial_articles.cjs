#!/usr/bin/env node

/**
 * 教程文章批量生成脚本
 * 根据知识图谱节点生成1-3篇教程文章，每篇2000字以内
 * 使用并发处理提高效率，一次处理10个节点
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
let processedNodes = 0;
let totalNodes = 0;
let successCount = 0;
let failCount = 0;

// 登录获取认证token
async function login() {
  try {
    console.log('🔐 正在登录...');
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);

    if (response.data.code === 200) {
      authToken = response.data.data.token;
      userId = response.data.data.userId;
      api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      console.log('✅ 登录成功');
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
      allTags = response.data.data.filter(tag => 
        tag.tagName !== 'Python' && tag.tagName !== '编程基础'
      );
      console.log(`✅ 获取到 ${allTags.length} 个可用标签`);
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

// 获取知识图谱节点
async function getGraphNodes() {
  try {
    console.log('🗺️ 正在获取知识图谱节点...');
    const response = await api.get(`/api/graph/list?user_id=${userId}`);
    
    if (response.data.code === 200) {
      const graphs = response.data.data;
      let allNodes = [];
      
      for (const graph of graphs) {
        // 使用Python知识图谱或官方图谱
        if (graph.isOfficial === 1 || graph.name === 'Python知识图谱') {
          console.log(`📖 处理图谱: ${graph.name} (ID: ${graph.graph_id})`);
          const detailsResponse = await api.get(`/api/graph/details?graph_id=${graph.graph_id}`);
          if (detailsResponse.data.code === 200) {
            const nodes = detailsResponse.data.data.nodes || [];
            console.log(`   找到 ${nodes.length} 个节点`);
            allNodes = allNodes.concat(nodes);
          }
        }
      }
      
      totalNodes = allNodes.length;
      console.log(`✅ 获取到 ${totalNodes} 个节点`);
      return allNodes;
    } else {
      console.error('❌ 获取节点失败:', response.data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ 获取节点出错:', error.message);
    return [];
  }
}

// 为节点生成文章内容（流式输出）
async function generateArticleContent(node, articleIndex) {
  const prompt = `请为Python编程概念"${node.name}"生成一篇详细的教程文章。

要求：
1. 文章标题要简洁明了，突出核心概念
2. 文章内容要详细实用，包含理论讲解和代码示例
3. 字数控制在2000字以内
4. 使用Markdown格式编写
5. 代码示例必须使用\`\`\`python代码块格式
6. 文章结构要清晰，包含引言、核心内容、实例演示、总结等部分
7. 内容要适合初学者理解，同时也要有深度

节点描述：${node.description || '无描述'}

请生成第${articleIndex + 1}篇关于"${node.name}"的教程文章。`;

  try {
    console.log(`    🤖 正在生成第 ${articleIndex + 1} 篇文章内容...`);
    console.log(`    📝 生成内容（流式输出）:`);
    console.log(`    =====================================`);
    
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
              console.log(`\n    =====================================`);
              console.log(`    ✅ 第 ${articleIndex + 1} 篇文章内容生成完成`);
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
        console.error(`\n    ❌ 流式输出错误:`, error.message);
        reject(error);
      });
      
      response.data.on('end', () => {
        if (fullContent) {
          console.log(`\n    =====================================`);
          console.log(`    ✅ 第 ${articleIndex + 1} 篇文章内容生成完成`);
          resolve(fullContent);
        } else {
          reject(new Error('未接收到任何内容'));
        }
      });
    });
  } catch (error) {
    console.error(`    ❌ 生成文章内容失败:`, error.message);
    return null;
  }
}

// 为节点选择合适的标签
function selectTagsForNode(node, availableTags) {
  const nodeName = node.name.toLowerCase();
  const nodeDesc = (node.description || '').toLowerCase();
  
  // 根据节点名称和描述匹配相关标签
  const matchedTags = availableTags.filter(tag => {
    const tagName = tag.tagName.toLowerCase();
    return nodeName.includes(tagName) || 
           tagName.includes(nodeName) ||
           nodeDesc.includes(tagName) ||
           tagName.includes(nodeDesc);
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
async function createArticle(node, content, selectedTags) {
  try {
    const articleData = {
      title: content.split('\n')[0].replace(/^#+\s*/, ''), // 提取标题
      content: content,
      editorType: 'markdown', // Markdown编辑器
      tags: selectedTags.map(tag => tag.tagId) // 标签ID数组
    };

    console.log(`    📝 正在创建文章: ${articleData.title}`);
    console.log(`    🏷️ 标签: ${selectedTags.map(t => t.tagName).join(', ')}`);

    const response = await api.post(`/article/create?userId=${userId}`, articleData);
    
    if (response.data.code === 200) {
      console.log(`    ✅ 文章创建成功! ID: ${response.data.data}`);
      return { articleId: response.data.data, title: articleData.title };
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    console.error(`    ❌ 创建文章失败:`, error.message);
    return null;
  }
}

// 处理单个节点
async function processNode(node, nodeIndex) {
  console.log(`\n[${nodeIndex + 1}/${totalNodes}] 处理节点: ${node.name}`);
  
  // 为每个节点生成1-3篇文章
  const numArticles = Math.floor(Math.random() * 3) + 1; // 1-3篇
  console.log(`  📝 计划生成 ${numArticles} 篇文章`);
  
  let nodeSuccess = 0;
  let nodeFail = 0;
  
  for (let i = 0; i < numArticles; i++) {
    console.log(`\n  [${i + 1}/${numArticles}] 生成第 ${i + 1} 篇文章...`);
    
    // 生成文章内容
    const content = await generateArticleContent(node, i);
    if (!content) {
      nodeFail++;
      continue;
    }
    
    // 选择标签
    const selectedTags = selectTagsForNode(node, allTags);
    console.log(`  🏷️ 选择标签: ${selectedTags.map(t => t.tagName).join(', ')}`);
    
    // 创建文章
    const article = await createArticle(node, content, selectedTags);
    if (article) {
      console.log(`  ✅ 文章创建成功: ${article.title}`);
      nodeSuccess++;
    } else {
      nodeFail++;
    }
    
    // 文章间延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log(`  📊 节点 ${node.name} 完成: 成功 ${nodeSuccess} 篇，失败 ${nodeFail} 篇`);
  return { success: nodeSuccess, fail: nodeFail };
}

// 批量处理节点（每批10个）
async function processNodesBatch(nodes, startIndex) {
  const batchSize = 10;
  const endIndex = Math.min(startIndex + batchSize, nodes.length);
  const batch = nodes.slice(startIndex, endIndex);
  
  console.log(`\n🚀 处理批次 ${Math.floor(startIndex / batchSize) + 1}: 节点 ${startIndex + 1}-${endIndex}`);
  console.log('=====================================');
  
  // 并发处理批次中的节点
  const promises = batch.map((node, index) => 
    processNode(node, startIndex + index)
  );
  
  const results = await Promise.all(promises);
  
  // 统计结果
  const batchSuccess = results.reduce((sum, result) => sum + result.success, 0);
  const batchFail = results.reduce((sum, result) => sum + result.fail, 0);
  
  successCount += batchSuccess;
  failCount += batchFail;
  processedNodes += batch.length;
  
  console.log(`\n📊 批次完成: 成功 ${batchSuccess} 篇，失败 ${batchFail} 篇`);
  console.log(`📈 总进度: ${processedNodes}/${totalNodes} 节点，成功 ${successCount} 篇，失败 ${failCount} 篇`);
  
  return { success: batchSuccess, fail: batchFail };
}

// 主函数
async function main() {
  console.log('🚀 教程文章批量生成脚本启动');
  console.log('=====================================');
  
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
  
  // 获取节点
  const nodes = await getGraphNodes();
  if (nodes.length === 0) {
    console.error('❌ 没有找到节点，脚本终止');
    return;
  }
  
  console.log(`\n🎯 开始生成教程文章`);
  console.log(`📊 总节点数: ${totalNodes}`);
  console.log(`🏷️ 可用标签数: ${allTags.length}`);
  console.log('=====================================');
  
  const startTime = Date.now();
  
  // 分批处理节点
  const batchSize = 10;
  for (let i = 0; i < nodes.length; i += batchSize) {
    await processNodesBatch(nodes, i);
    
    // 批次间延迟
    if (i + batchSize < nodes.length) {
      console.log('\n⏳ 批次间延迟 3 秒...');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
  
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log('\n🎉 教程文章生成完成！');
  console.log('=====================================');
  console.log(`📊 处理统计:`);
  console.log(`   总节点数: ${totalNodes}`);
  console.log(`   成功文章: ${successCount} 篇`);
  console.log(`   失败文章: ${failCount} 篇`);
  console.log(`   成功率: ${((successCount / (successCount + failCount)) * 100).toFixed(1)}%`);
  console.log(`   总耗时: ${duration} 秒`);
  console.log(`   平均速度: ${(totalNodes / (duration / 60)).toFixed(1)} 节点/分钟`);
}

// 运行主函数
main().catch(error => {
  console.error('❌ 脚本执行出错:', error);
  process.exit(1);
});
