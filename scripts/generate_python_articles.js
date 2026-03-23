import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';
const MAX_CONCURRENT = 5; // 最大并发数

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

// 获取图谱列表
async function getGraphList() {
  try {
    console.log('正在获取图谱列表...');
    const response = await api.get(`/api/graph/list?user_id=${userId}`);
    
    if (response.data && response.data.data) {
      const pythonGraph = response.data.data.find(graph => graph.name === 'Python知识图谱');
      if (pythonGraph) {
        console.log(`找到Python知识图谱！图谱ID: ${pythonGraph.graph_id}`);
        return pythonGraph.graph_id;
      } else {
        console.error('未找到Python知识图谱');
        return null;
      }
    } else {
      console.error('获取图谱列表失败：', response.data);
      return null;
    }
  } catch (error) {
    console.error('获取图谱列表出错：', error.message);
    return null;
  }
}

// 获取图谱中的所有节点
async function getGraphNodes(graphId) {
  try {
    console.log('正在获取图谱节点...');
    const response = await api.get(`/api/graph/details?graph_id=${graphId}`);
    
    if (response.data && response.data.data && response.data.data.nodes) {
      console.log(`获取到 ${response.data.data.nodes.length} 个节点`);
      return response.data.data.nodes;
    } else {
      console.error('获取节点失败：', response.data);
      return [];
    }
  } catch (error) {
    console.error('获取节点出错：', error.message);
    return [];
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
async function generateArticleContent(nodeName, nodeDescription) {
  try {
    const prompt = `请为Python编程概念"${nodeName}"生成一篇完整的教程文章。

要求：
1. 使用Markdown格式，输出纯文本
2. 文章长度控制在2000-3000字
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

当前节点描述：${nodeDescription}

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
    console.error(`生成文章内容失败 (${nodeName}):`, error.message);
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

// 处理单个节点生成文章
async function processNodeArticle(node, index, total) {
  console.log(`\n[${index + 1}/${total}] 开始为节点生成文章: ${node.name} (ID: ${node.node_id})`);
  
  try {
    // 生成文章内容
    const articleContent = await generateArticleContent(node.name, node.description);
    
    if (!articleContent) {
      console.log(`❌ 节点 "${node.name}" 文章内容生成失败！`);
      return { success: false, nodeId: node.node_id, nodeName: node.name, error: '内容生成失败' };
    }
    
    console.log(`✅ 文章内容生成成功 (${articleContent.length} 字符)`);
    
    // 提取标题（从内容的第一行）
    const lines = articleContent.split('\n');
    const title = lines[0].replace(/^#\s*/, '') || `${node.name} - Python编程教程`;
    
    // 获取或创建相关标签
    const allTags = await getAllTags();
    const tagIds = [];
    
    // 为Python相关概念创建标签
    const tagNames = ['Python', '编程教程', '技术文章'];
    
    // 根据节点名称添加特定标签
    if (node.name.includes('基础') || node.name.includes('Python')) {
      tagNames.push('Python基础');
    }
    if (node.name.includes('数据')) {
      tagNames.push('数据类型');
    }
    if (node.name.includes('函数')) {
      tagNames.push('函数');
    }
    if (node.name.includes('面向对象') || node.name.includes('OOP')) {
      tagNames.push('面向对象编程');
    }
    if (node.name.includes('循环') || node.name.includes('控制')) {
      tagNames.push('控制流');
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
      return { success: true, nodeId: node.node_id, nodeName: node.name, articleId, title };
    } else {
      console.log(`❌ 文章 "${title}" 创建失败！`);
      return { success: false, nodeId: node.node_id, nodeName: node.name, error: '文章创建失败' };
    }
  } catch (error) {
    console.error(`处理节点 "${node.name}" 时出错:`, error.message);
    return { success: false, nodeId: node.node_id, nodeName: node.name, error: error.message };
  }
}

// 并发控制函数
async function processNodesConcurrently(nodes) {
  const results = [];
  const chunks = [];
  const chunkSize = Math.ceil(nodes.length / MAX_CONCURRENT);
  
  // 将节点分组
  for (let i = 0; i < nodes.length; i += chunkSize) {
    chunks.push(nodes.slice(i, i + chunkSize));
  }
  
  console.log(`\n使用 ${chunks.length} 个并发组处理 ${nodes.length} 个节点...`);
  console.log('=====================================');
  
  // 处理每个组
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`\n处理第 ${i + 1}/${chunks.length} 组 (${chunk.length} 个节点)`);
    
    // 并发处理当前组的所有节点
    const chunkPromises = chunk.map((node, nodeIndex) => 
      processNodeArticle(node, i * chunkSize + nodeIndex, nodes.length)
    );
    
    // 等待当前组完成
    const chunkResults = await Promise.allSettled(chunkPromises);
    
    // 处理结果
    chunkResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        const node = chunk[index];
        console.error(`节点 "${node.name}" 处理异常:`, result.reason);
        results.push({ 
          success: false, 
          nodeId: node.node_id, 
          nodeName: node.name, 
          error: result.reason.message 
        });
      }
    });
    
    // 组间延迟
    if (i < chunks.length - 1) {
      console.log('等待3秒后处理下一组...');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
  
  return results;
}

// 主函数
async function main() {
  console.log('🚀 开始为Python知识图谱生成教程文章...');
  console.log(`⚡ 最大并发数: ${MAX_CONCURRENT}`);
  console.log('=====================================');
  
  const startTime = Date.now();
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 获取图谱
  const graphId = await getGraphList();
  if (!graphId) {
    console.error('❌ 获取图谱失败，程序退出');
    return;
  }
  
  // 3. 获取节点列表
  const nodes = await getGraphNodes(graphId);
  if (nodes.length === 0) {
    console.error('❌ 未找到节点，程序退出');
    return;
  }
  
  // 4. 并发处理节点
  const results = await processNodesConcurrently(nodes);
  
  // 5. 统计结果
  const endTime = Date.now();
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;
  const failedNodes = results.filter(r => !r.success);
  const createdArticles = results.filter(r => r.success);
  
  console.log('\n=====================================');
  console.log('🎉 所有节点处理完成！');
  console.log(`✅ 成功: ${successCount} 个节点`);
  console.log(`❌ 失败: ${failCount} 个节点`);
  console.log(`📊 总计: ${nodes.length} 个节点`);
  console.log(`⏱️  耗时: ${Math.round((endTime - startTime) / 1000)} 秒`);
  
  if (createdArticles.length > 0) {
    console.log('\n📝 创建的文章:');
    createdArticles.forEach(article => {
      console.log(`   - ${article.title} (节点: ${article.nodeName})`);
    });
  }
  
  if (failedNodes.length > 0) {
    console.log('\n❌ 失败的节点:');
    failedNodes.forEach(node => {
      console.log(`   - ${node.nodeName} (ID: ${node.nodeId}): ${node.error}`);
    });
  }
  
  console.log('\n✨ 建议检查失败的节点，可能需要手动处理。');
}

// 运行主函数
main().catch(console.error);
