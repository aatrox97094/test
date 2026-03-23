import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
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

// 获取节点详情
async function getNodeDetails(nodeId) {
  try {
    console.log(`正在获取节点详情，nodeId: ${nodeId}`);
    const response = await api.get(`/api/graph/node/detail?node_id=${nodeId}`);
    
    if (response.data && response.data.code === 200 && response.data.data) {
      console.log('节点详情获取成功：', response.data.data);
      return response.data.data;
    } else {
      console.error('获取节点详情失败：', response.data);
      return null;
    }
  } catch (error) {
    console.error('获取节点详情出错：', error.message);
    return null;
  }
}

// 测试标签搜索文章
async function testSearchArticlesByTagId(tagId) {
  try {
    console.log(`正在测试标签ID ${tagId} 的文章搜索...`);
    const response = await api.get(`/article/search/tagId?tagId=${tagId}`);
    
    console.log(`标签ID ${tagId} 的文章搜索结果：`, response.data);
    return response.data;
  } catch (error) {
    console.error(`标签ID ${tagId} 的文章搜索出错：`, error.message);
    return null;
  }
}

// 测试标签搜索题目
async function testSearchProblemsByTag(tagId) {
  try {
    console.log(`正在测试标签ID ${tagId} 的题目搜索...`);
    const response = await api.get(`/api/oj/problems/tag/${tagId}`);
    
    console.log(`标签ID ${tagId} 的题目搜索结果：`, response.data);
    return response.data;
  } catch (error) {
    console.error(`标签ID ${tagId} 的题目搜索出错：`, error.message);
    return null;
  }
}

// 主函数
async function main() {
  console.log('🔍 开始调试节点标签和相关内容推荐...');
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
  
  // 4. 选择前3个节点进行测试
  const testNodes = nodes.slice(0, 3);
  console.log(`\n📋 选择前 ${testNodes.length} 个节点进行测试:`);
  testNodes.forEach((node, index) => {
    console.log(`   ${index + 1}. ${node.name} (ID: ${node.node_id})`);
  });
  
  // 5. 测试每个节点
  for (let i = 0; i < testNodes.length; i++) {
    const node = testNodes[i];
    console.log(`\n🔍 测试节点 ${i + 1}: ${node.name} (ID: ${node.node_id})`);
    console.log('-------------------------------------');
    
    // 获取节点详情
    const nodeDetails = await getNodeDetails(node.node_id);
    if (!nodeDetails) {
      console.log('❌ 无法获取节点详情');
      continue;
    }
    
    console.log('📊 节点标签信息:');
    if (nodeDetails.tags && nodeDetails.tags.length > 0) {
      nodeDetails.tags.forEach((tag, tagIndex) => {
        console.log(`   ${tagIndex + 1}. ${tag.name} (ID: ${tag.tag_id})`);
      });
      
      // 测试每个标签的内容搜索
      for (const tag of nodeDetails.tags) {
        console.log(`\n🔍 测试标签: ${tag.name} (ID: ${tag.tag_id})`);
        
        // 测试文章搜索
        await testSearchArticlesByTagId(tag.tag_id);
        
        // 测试题目搜索
        await testSearchProblemsByTag(tag.tag_id);
        
        console.log('---');
      }
    } else {
      console.log('   ❌ 节点没有标签');
    }
    
    // 添加延迟
    if (i < testNodes.length - 1) {
      console.log('\n等待2秒后测试下一个节点...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  console.log('\n=====================================');
  console.log('🎉 调试完成！');
}

// 运行主函数
main().catch(console.error);
