import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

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

// 为节点添加标签
async function addTagToNode(nodeId, tagId) {
  try {
    const response = await api.post(`/api/graph/tag/addToNode`, {
      node_id: nodeId,
      tag_id: tagId
    });
    
    if (response.data && response.data.code === 200) {
      return true;
    } else {
      console.error(`为节点 ${nodeId} 添加标签 ${tagId} 失败:`, response.data);
      return false;
    }
  } catch (error) {
    console.error(`为节点 ${nodeId} 添加标签 ${tagId} 出错:`, error.message);
    return false;
  }
}

// 使用AI生成标签
async function generateTagsForNode(nodeName, nodeDescription) {
  try {
    const prompt = `请为Python编程概念"${nodeName}"生成3-5个合适的标签。

节点描述：${nodeDescription ? nodeDescription.substring(0, 500) + '...' : '无描述'}

要求：
1. 标签应该准确反映节点的内容和技术领域
2. 标签要简洁明了，适合用于分类和搜索
3. 必须包含"Python"作为基础标签
4. 其他标签应该涵盖：技术类型（如数据类型、控制流、函数等）、难度级别（如基础、进阶、高级）、应用领域（如Web开发、数据科学、机器学习等）
5. 只输出标签名称，用逗号分隔，不要其他解释

示例格式：Python, 数据类型, 基础, 编程基础`;

    const response = await axios.post(DEEPSEEK_API_URL, {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的Python编程专家，擅长为编程概念生成准确、有用的标签。请用中文回答，输出要简洁准确。'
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

    if (response.data && response.data.choices && response.data.choices[0]) {
      const content = response.data.choices[0].message.content.trim();
      // 解析标签，去除多余的空格和标点
      const tags = content.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      console.log(`   🤖 AI生成标签: ${tags.join(', ')}`);
      return tags;
    } else {
      throw new Error('API响应格式错误');
    }
  } catch (error) {
    console.error(`AI生成标签失败 (${nodeName}):`, error.message);
    // 返回默认标签
    return ['Python', '编程基础'];
  }
}

// 主函数
async function main() {
  console.log('🏷️ 开始为Python知识图谱节点添加标签...');
  console.log('=====================================');
  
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
  
  // 4. 获取所有标签
  const allTags = await getAllTags();
  console.log(`获取到 ${allTags.length} 个现有标签`);
  
  // 5. 处理每个节点
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    console.log(`\n[${i + 1}/${nodes.length}] 处理节点: ${node.name} (ID: ${node.node_id})`);
    
    // 检查节点是否已有标签
    if (node.tags && node.tags.length > 0) {
      console.log(`   ⏭️ 节点已有 ${node.tags.length} 个标签，跳过`);
      continue;
    }
    
    // 使用AI生成标签
    const tagNames = await generateTagsForNode(node.name, node.description);
    
    let nodeSuccess = true;
    
    for (const tagName of tagNames) {
      // 查找或创建标签
      let tag = allTags.find(t => t.tagName === tagName);
      if (!tag) {
        console.log(`   🔨 创建新标签: ${tagName}`);
        tag = await createTag(tagName);
        if (tag) {
          allTags.push(tag);
        }
      }
      
      if (tag) {
        // 为节点添加标签
        const addSuccess = await addTagToNode(node.node_id, tag.tagId);
        if (addSuccess) {
          console.log(`   ✅ 成功添加标签: ${tagName}`);
        } else {
          console.log(`   ❌ 添加标签失败: ${tagName}`);
          nodeSuccess = false;
        }
      } else {
        console.log(`   ❌ 标签创建失败: ${tagName}`);
        nodeSuccess = false;
      }
    }
    
    if (nodeSuccess) {
      successCount++;
    } else {
      failCount++;
    }
    
    // 添加延迟
    if (i < nodes.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.log('\n=====================================');
  console.log('🎉 标签添加完成！');
  console.log(`✅ 成功: ${successCount} 个节点`);
  console.log(`❌ 失败: ${failCount} 个节点`);
  console.log(`📊 总计: ${nodes.length} 个节点`);
}

// 运行主函数
main().catch(console.error);
