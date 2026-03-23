const axios = require('axios');

const BASE_URL = 'http://localhost:8080';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

async function checkGraphs() {
  try {
    // 登录
    console.log('🔐 正在登录...');
    const loginResponse = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);
    
    if (loginResponse.data.code === 200) {
      const userId = loginResponse.data.data.userId;
      console.log('✅ 登录成功，用户ID:', userId);
      
      // 获取图谱列表
      console.log('\n📋 正在获取图谱列表...');
      const response = await api.get(`/api/graph/list?user_id=${userId}`);
      
      if (response.data.code === 200) {
        const graphs = response.data.data;
        console.log(`✅ 找到 ${graphs.length} 个图谱:`);
        
        graphs.forEach((graph, index) => {
          console.log(`  ${index + 1}. ${graph.name} (ID: ${graph.graph_id})`);
          console.log(`     描述: ${graph.description}`);
          console.log(`     是否官方: ${graph.isOfficial === 1 ? '是' : '否'}`);
          console.log(`     用户ID: ${graph.user_id}`);
          console.log('');
        });
        
        // 检查官方图谱
        const officialGraphs = graphs.filter(g => g.isOfficial === 1);
        console.log(`📊 官方图谱数量: ${officialGraphs.length}`);
        
        if (officialGraphs.length > 0) {
          console.log('\n🎯 官方图谱详情:');
          for (const graph of officialGraphs) {
            console.log(`\n📖 图谱: ${graph.name}`);
            const detailsResponse = await api.get(`/api/graph/details?graph_id=${graph.graph_id}`);
            if (detailsResponse.data.code === 200) {
              const nodes = detailsResponse.data.data.nodes || [];
              console.log(`   节点数量: ${nodes.length}`);
              if (nodes.length > 0) {
                console.log('   前5个节点:');
                nodes.slice(0, 5).forEach((node, i) => {
                  console.log(`     ${i + 1}. ${node.name} (ID: ${node.node_id})`);
                });
              }
            }
          }
        }
        
      } else {
        console.error('❌ 获取图谱列表失败:', response.data.message);
      }
    } else {
      console.error('❌ 登录失败:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('❌ 出错:', error.message);
  }
}

checkGraphs();
