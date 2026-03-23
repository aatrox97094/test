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

// 测试移除标签
async function testRemoveTag(nodeId, tagId) {
  try {
    console.log(`测试移除标签: node_id=${nodeId}, tag_id=${tagId}`);
    console.log('请求URL:', `/api/graph/tag/removeFromNode`);
    console.log('请求参数:', { node_id: nodeId, tag_id: tagId });
    
    const response = await api.delete(`/api/graph/tag/removeFromNode`, {
      node_id: nodeId,
      tag_id: tagId
    });
    
    console.log('响应状态:', response.status);
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    
    if (response.data.code === 200) {
      console.log('✅ 成功移除标签');
      return true;
    } else {
      console.log('❌ 移除失败');
      return false;
    }
  } catch (error) {
    console.log('❌ 移除出错:');
    console.log('错误状态:', error.response?.status);
    console.log('错误数据:', error.response?.data);
    console.log('错误消息:', error.message);
    return false;
  }
}

// 主函数
async function main() {
  console.log('🧪 测试单个标签移除...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 测试移除节点27的Python标签
  console.log('\n测试节点27...');
  await testRemoveTag(27, 7);
  
  // 3. 等待一下
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 4. 测试移除节点29的Python标签
  console.log('\n测试节点29...');
  await testRemoveTag(29, 7);
}

// 运行主函数
main().catch(console.error);
