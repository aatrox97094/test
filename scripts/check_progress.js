import axios from 'axios';

const BASE_URL = 'http://localhost:8080';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

let userId = null;

async function login() {
  try {
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);
    if (response.data && response.data.data && response.data.data.userId) {
      userId = response.data.data.userId;
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function checkProgress() {
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.log('登录失败');
    return;
  }

  try {
    const response = await api.get(`/api/graph/list?user_id=${userId}`);
    const pythonGraph = response.data.data.find(graph => graph.name === 'Python知识图谱');
    
    if (pythonGraph) {
      const nodesResponse = await api.get(`/api/graph/details?graph_id=${pythonGraph.graph_id}`);
      const nodes = nodesResponse.data.data.nodes;
      
      console.log(`\n📊 进度检查 - ${new Date().toLocaleTimeString()}`);
      console.log(`总节点数: ${nodes.length}`);
      
      // 检查有多少节点有详细描述（超过100字符）
      const detailedNodes = nodes.filter(node => node.description && node.description.length > 100);
      console.log(`已更新节点数: ${detailedNodes.length}`);
      console.log(`进度: ${Math.round((detailedNodes.length / nodes.length) * 100)}%`);
      
      if (detailedNodes.length > 0) {
        console.log('\n最近更新的节点:');
        detailedNodes.slice(-5).forEach(node => {
          console.log(`- ${node.name} (${node.description.length} 字符)`);
        });
      }
    }
  } catch (error) {
    console.log('检查进度失败:', error.message);
  }
}

// 每30秒检查一次进度
setInterval(checkProgress, 30000);

console.log('开始监控进度...');
checkProgress();

