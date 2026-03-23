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

// 登录函数
async function login() {
  try {
    console.log('正在登录admin账户...');
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);
    
    if (response.data && response.data.data && response.data.data.userId) {
      const userId = response.data.data.userId;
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

// 测试移除标签API
async function testRemoveTagAPI() {
  try {
    console.log('测试移除标签API...');
    
    // 测试不同的API调用方式
    console.log('\n1. 测试DELETE方法（修复后的方式）:');
    try {
      const response1 = await api.delete(`/api/graph/tag/removeFromNode`, {
        node_id: 26,
        tag_id: 7
      });
      console.log('DELETE方法响应:', response1.data);
    } catch (error) {
      console.log('DELETE方法错误:', error.response?.data || error.message);
      console.log('错误详情:', error.response?.status, error.response?.statusText);
    }
    
    console.log('\n2. 测试POST方法:');
    try {
      const response2 = await api.post(`/api/graph/tag/removeFromNode`, {
        node_id: 26,
        tag_id: 7
      });
      console.log('POST方法响应:', response2.data);
    } catch (error) {
      console.log('POST方法错误:', error.response?.data || error.message);
    }
    
    console.log('\n3. 测试PUT方法:');
    try {
      const response3 = await api.put(`/api/graph/tag/removeFromNode`, {
        node_id: 26,
        tag_id: 7
      });
      console.log('PUT方法响应:', response3.data);
    } catch (error) {
      console.log('PUT方法错误:', error.response?.data || error.message);
    }
    
    console.log('\n4. 测试GET方法（查询当前标签）:');
    try {
      const response4 = await api.get(`/api/graph/details?graph_id=9`);
      console.log('图谱详情响应:', response4.data);
      if (response4.data.data && response4.data.data.nodes) {
        const node = response4.data.data.nodes.find(n => n.node_id === 26);
        if (node) {
          console.log('节点26的标签:', node.tags);
        }
      }
    } catch (error) {
      console.log('GET方法错误:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('测试API出错:', error.message);
  }
}

// 主函数
async function main() {
  console.log('🧪 测试移除标签API...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 测试API
  await testRemoveTagAPI();
}

// 运行主函数
main().catch(console.error);
