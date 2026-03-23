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

// 测试不同的API调用方式
async function testDifferentCallMethods() {
  try {
    console.log('测试不同的API调用方式...');
    
    // 方法1: 直接传递参数（前端方式）
    console.log('\n1. 方法1: 直接传递参数（前端方式）');
    try {
      const response1 = await api.delete(`/api/graph/tag/removeFromNode`, {
        node_id: 26,
        tag_id: 7
      });
      console.log('方法1响应:', response1.data);
    } catch (error) {
      console.log('方法1错误:', error.response?.data || error.message);
    }
    
    // 方法2: 使用params包装
    console.log('\n2. 方法2: 使用params包装');
    try {
      const response2 = await api.delete(`/api/graph/tag/removeFromNode`, {
        params: {
          node_id: 26,
          tag_id: 7
        }
      });
      console.log('方法2响应:', response2.data);
    } catch (error) {
      console.log('方法2错误:', error.response?.data || error.message);
    }
    
    // 方法3: 使用URL参数
    console.log('\n3. 方法3: 使用URL参数');
    try {
      const response3 = await api.delete(`/api/graph/tag/removeFromNode?node_id=26&tag_id=7`);
      console.log('方法3响应:', response3.data);
    } catch (error) {
      console.log('方法3错误:', error.response?.data || error.message);
    }
    
    // 方法4: 使用POST方法
    console.log('\n4. 方法4: 使用POST方法');
    try {
      const response4 = await api.post(`/api/graph/tag/removeFromNode`, {
        node_id: 26,
        tag_id: 7
      });
      console.log('方法4响应:', response4.data);
    } catch (error) {
      console.log('方法4错误:', error.response?.data || error.message);
    }
    
    // 方法5: 使用PUT方法
    console.log('\n5. 方法5: 使用PUT方法');
    try {
      const response5 = await api.put(`/api/graph/tag/removeFromNode`, {
        node_id: 26,
        tag_id: 7
      });
      console.log('方法5响应:', response5.data);
    } catch (error) {
      console.log('方法5错误:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('测试API出错:', error.message);
  }
}

// 主函数
async function main() {
  console.log('🧪 测试前端移除标签API调用方式...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 测试不同的调用方式
  await testDifferentCallMethods();
}

// 运行主函数
main().catch(console.error);
