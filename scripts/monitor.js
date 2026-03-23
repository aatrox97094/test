import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
});

async function checkProgress() {
  try {
    // 登录
    const loginRes = await api.post('/user/login?userName=Admin&userPassword=123456');
    const userId = loginRes.data.data.userId;
    
    // 获取图谱
    const graphRes = await api.get(`/api/graph/list?user_id=${userId}`);
    const pythonGraph = graphRes.data.data.find(g => g.name === 'Python知识图谱');
    
    // 获取节点
    const nodesRes = await api.get(`/api/graph/details?graph_id=${pythonGraph.graph_id}`);
    const nodes = nodesRes.data.data.nodes;
    
    // 统计
    const total = nodes.length;
    const detailed = nodes.filter(n => n.description && n.description.length > 500);
    const progress = Math.round((detailed.length / total) * 100);
    
    console.log(`\n📊 ${new Date().toLocaleTimeString()} - 进度: ${detailed.length}/${total} (${progress}%)`);
    
    if (detailed.length > 0) {
      console.log('最近更新的节点:');
      detailed.slice(-3).forEach(node => {
        console.log(`  - ${node.name} (${node.description.length} 字符)`);
      });
    }
    
  } catch (error) {
    console.log('检查失败:', error.message);
  }
}

console.log('开始监控进度...');
setInterval(checkProgress, 10000);
checkProgress();

