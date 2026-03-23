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

// 获取所有图谱
async function getAllGraphs() {
  try {
    console.log('正在获取所有图谱...');
    const response = await api.get(`/api/graph/list?user_id=${userId}`);
    
    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 获取到 ${response.data.data.length} 个图谱`);
      return response.data.data;
    } else {
      console.error('❌ 获取图谱失败:', response.data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ 获取图谱出错:', error.message);
    return [];
  }
}

// 获取图谱详情（包含节点）
async function getGraphDetails(graphId) {
  try {
    console.log(`正在获取图谱 ${graphId} 的详情...`);
    const response = await api.get(`/api/graph/details?graph_id=${graphId}`);
    
    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 获取到图谱详情，包含 ${response.data.data.nodes?.length || 0} 个节点`);
      return response.data.data;
    } else {
      console.error('❌ 获取图谱详情失败:', response.data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ 获取图谱详情出错:', error.message);
    return null;
  }
}

// 移除标签方法（使用您成功的调用方式）
async function removeTagFromNode(nodeId, tagId) {
  try {
    console.log(`  🔄 移除标签: node_id=${nodeId}, tag_id=${tagId}`);
    const response = await api.delete(`/api/graph/tag/removeFromNode`, {
      node_id: nodeId,
      tag_id: tagId
    });
    
    if (response.data.code === 200) {
      console.log(`  ✅ 成功移除标签: ${response.data.message}`);
      return true;
    } else {
      console.log(`  ❌ 移除失败: ${response.data.message}`);
      return false;
    }
  } catch (error) {
    console.log(`  ❌ 移除出错: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// 处理单个节点的标签清理
async function processNodeTags(node, nodeIndex, totalNodes) {
  console.log(`\n[${nodeIndex}/${totalNodes}] 处理节点: ${node.name} (ID: ${node.node_id})`);
  
  if (!node.tags || node.tags.length === 0) {
    console.log(`  ⏭️ 节点没有标签，跳过`);
    return { success: 0, fail: 0, skipped: 1 };
  }
  
  // 检查是否包含"Python"标签
  const pythonTags = node.tags.filter(tag => 
    tag.name && (tag.name.toLowerCase() === 'python' || tag.name.includes('Python'))
  );
  
  if (pythonTags.length === 0) {
    console.log(`  ⏭️ 节点不包含"Python"标签，跳过`);
    return { success: 0, fail: 0, skipped: 1 };
  }
  
  console.log(`  🔍 找到 ${pythonTags.length} 个"Python"标签`);
  
  // 逐个移除"Python"标签
  let successCount = 0;
  let failCount = 0;
  
  for (const pythonTag of pythonTags) {
    console.log(`  🗑️ 移除标签: ${pythonTag.name} (ID: ${pythonTag.tag_id})`);
    
    const success = await removeTagFromNode(node.node_id, pythonTag.tag_id);
    
    if (success) {
      successCount++;
    } else {
      failCount++;
    }
    
    // 标签间延迟
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  if (successCount > 0) {
    console.log(`  ✅ 成功移除 ${successCount} 个"Python"标签`);
  }
  if (failCount > 0) {
    console.log(`  ❌ 移除失败 ${failCount} 个"Python"标签`);
  }
  
  return { success: successCount, fail: failCount, skipped: 0 };
}

// 主函数
async function main() {
  console.log('🚀 开始移除所有节点的"Python"标签...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 获取所有图谱
  const graphs = await getAllGraphs();
  if (graphs.length === 0) {
    console.error('❌ 没有找到图谱，程序退出');
    return;
  }
  
  // 3. 找到Python知识图谱
  const pythonGraph = graphs.find(graph => 
    graph.name && graph.name.includes('Python') && graph.name.includes('知识图谱')
  );
  
  if (!pythonGraph) {
    console.error('❌ 没有找到Python知识图谱，程序退出');
    console.log('可用图谱:', graphs.map(g => g.name));
    return;
  }
  
  console.log(`\n📊 找到Python知识图谱: ${pythonGraph.name} (ID: ${pythonGraph.graph_id})`);
  
  // 4. 获取图谱详情
  const graphDetails = await getGraphDetails(pythonGraph.graph_id);
  if (!graphDetails || !graphDetails.nodes) {
    console.error('❌ 获取图谱节点失败，程序退出');
    return;
  }
  
  console.log(`\n📋 图谱包含 ${graphDetails.nodes.length} 个节点`);
  
  // 5. 处理每个节点的标签
  let totalSuccess = 0;
  let totalFail = 0;
  let totalSkipped = 0;
  let processedNodes = 0;
  
  for (const node of graphDetails.nodes) {
    processedNodes++;
    const result = await processNodeTags(node, processedNodes, graphDetails.nodes.length);
    totalSuccess += result.success;
    totalFail += result.fail;
    totalSkipped += result.skipped;
    
    // 节点间延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n=====================================');
  console.log('🎉 "Python"标签移除完成！');
  console.log(`✅ 成功移除: ${totalSuccess} 个标签`);
  console.log(`❌ 移除失败: ${totalFail} 个标签`);
  console.log(`⏭️ 跳过节点: ${totalSkipped} 个节点`);
  console.log(`📊 处理节点: ${processedNodes} 个`);
  
  if (totalFail > 0) {
    console.log('\n⚠️ 部分标签移除失败，可能的原因：');
    console.log('1. 后端API存在问题');
    console.log('2. 网络连接问题');
    console.log('3. 权限不足');
    console.log('\n💡 建议：');
    console.log('- 检查后端API状态');
    console.log('- 手动通过前端界面移除剩余的标签');
  } else {
    console.log('\n🎉 所有"Python"标签已成功移除！');
  }
}

// 运行主函数
main().catch(console.error);
