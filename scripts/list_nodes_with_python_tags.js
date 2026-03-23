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

// 主函数
async function main() {
  console.log('📋 列出所有包含"Python"标签的节点...');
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
  
  // 5. 筛选包含"Python"标签的节点
  const nodesWithPythonTags = graphDetails.nodes.filter(node => 
    node.tags && node.tags.some(tag => 
      tag.name && (tag.name.toLowerCase() === 'python' || tag.name.includes('Python'))
    )
  );
  
  console.log(`\n🎯 找到 ${nodesWithPythonTags.length} 个包含"Python"标签的节点:`);
  console.log('=====================================');
  
  let totalPythonTags = 0;
  
  nodesWithPythonTags.forEach((node, index) => {
    const pythonTags = node.tags.filter(tag => 
      tag.name && (tag.name.toLowerCase() === 'python' || tag.name.includes('Python'))
    );
    
    console.log(`\n[${index + 1}] 节点: ${node.name} (ID: ${node.node_id})`);
    console.log(`   包含 ${pythonTags.length} 个"Python"标签:`);
    
    pythonTags.forEach(tag => {
      console.log(`   - ${tag.name} (ID: ${tag.tag_id})`);
      totalPythonTags++;
    });
    
    console.log(`   其他标签: ${node.tags.filter(tag => 
      !(tag.name && (tag.name.toLowerCase() === 'python' || tag.name.includes('Python')))
    ).map(tag => tag.name).join(', ')}`);
  });
  
  console.log('\n=====================================');
  console.log('📊 统计信息:');
  console.log(`✅ 总节点数: ${graphDetails.nodes.length}`);
  console.log(`🎯 包含"Python"标签的节点: ${nodesWithPythonTags.length}`);
  console.log(`🏷️ 需要移除的"Python"标签总数: ${totalPythonTags}`);
  
  console.log('\n💡 建议操作:');
  console.log('1. 由于移除标签API存在问题，建议手动通过前端界面移除');
  console.log('2. 访问每个节点的详情页面，点击标签上的"×"按钮移除"Python"标签');
  console.log('3. 或者联系后端开发人员修复移除标签API');
  
  console.log('\n🔗 节点访问链接:');
  nodesWithPythonTags.forEach(node => {
    console.log(`   http://localhost:3000/node/${node.node_id} - ${node.name}`);
  });
}

// 运行主函数
main().catch(console.error);
