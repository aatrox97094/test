import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

// 创建axios实例
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// 测试API连接
async function testAPI() {
  try {
    console.log('测试API连接...');
    
    // 测试登录
    console.log('1. 测试登录...');
    const loginResponse = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);
    console.log('登录响应:', loginResponse.data);
    
    if (loginResponse.data && loginResponse.data.data && loginResponse.data.data.userId) {
      const userId = loginResponse.data.data.userId;
      console.log(`✅ 登录成功！用户ID: ${userId}`);
      
      // 测试创建图谱
      console.log('2. 测试创建图谱...');
      const graphResponse = await api.post('/api/graph/create', {
        user_id: userId,
        name: '测试图谱',
        description: '这是一个测试图谱'
      });
      console.log('图谱创建响应:', graphResponse.data);
      
      if (graphResponse.data && graphResponse.data.data && graphResponse.data.data.graph_id) {
        const graphId = graphResponse.data.data.graph_id;
        console.log(`✅ 图谱创建成功！图谱ID: ${graphId}`);
        
        // 测试创建节点
        console.log('3. 测试创建节点...');
        const nodeResponse = await api.post('/api/graph/node/create', {
          graph_id: graphId,
          name: '测试节点',
          description: '这是一个测试节点'
        });
        console.log('节点创建响应:', nodeResponse.data);
        
        if (nodeResponse.data && nodeResponse.data.data && nodeResponse.data.data.node_id) {
          console.log(`✅ 节点创建成功！节点ID: ${nodeResponse.data.data.node_id}`);
          console.log('🎉 所有API测试通过！可以运行主脚本了。');
        } else {
          console.error('❌ 节点创建失败');
        }
      } else {
        console.error('❌ 图谱创建失败');
      }
    } else {
      console.error('❌ 登录失败');
    }
    
  } catch (error) {
    console.error('❌ API测试失败:', error.message);
    if (error.response) {
      console.error('响应数据:', error.response.data);
      console.error('状态码:', error.response.status);
    }
  }
}

// 运行测试
testAPI();
