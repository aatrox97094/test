import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';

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

// 测试DeepSeek API连接
async function testDeepSeekAPI() {
  try {
    console.log('测试DeepSeek API连接...');
    
    const response = await axios.post(DEEPSEEK_API_URL, {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'user',
          content: '请说"Hello World"'
        }
      ],
      temperature: 0.3,
      max_tokens: 50
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      }
    });

    if (response.data && response.data.choices && response.data.choices[0]) {
      console.log('✅ DeepSeek API连接成功');
      console.log('响应:', response.data.choices[0].message.content);
      return true;
    } else {
      console.error('❌ DeepSeek API响应格式错误');
      return false;
    }
  } catch (error) {
    console.error('❌ DeepSeek API连接失败:', error.message);
    if (error.response) {
      console.error('状态码:', error.response.status);
      console.error('错误信息:', error.response.data);
    }
    return false;
  }
}

// 使用示例标签生成题目
async function generateSampleProblem() {
  try {
    const prompt = `请为标签"字符串处理"生成一个编程题目。

要求：
1. 题目难度：简单
2. 题目类型：字符串处理题
3. 编程语言：Python
4. 题目描述要清晰，包含输入输出格式说明
5. 提供2个测试用例，其中1个必须是样例用例
6. 样例用例要简单易懂，能帮助理解题目
7. 非样例用例要能测试边界情况

请按照以下JSON格式返回：
{
  "title": "题目标题",
  "description": "题目描述，包含输入输出格式",
  "difficulty": "简单",
  "category": "字符串",
  "language": "Python",
  "testCases": [
    {
      "input": "输入数据",
      "output": "期望输出",
      "isSample": true,
      "description": "样例说明"
    },
    {
      "input": "输入数据", 
      "output": "期望输出",
      "isSample": false,
      "description": "测试说明"
    }
  ]
}`;

    const response = await axios.post(DEEPSEEK_API_URL, {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的编程题目生成专家，擅长根据标签生成高质量的编程题目。请用中文回答，严格按照JSON格式返回。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      }
    });

    if (response.data && response.data.choices && response.data.choices[0]) {
      const content = response.data.choices[0].message.content.trim();
      console.log('🤖 AI生成题目内容:');
      console.log(content);
      
      // 尝试解析JSON
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const problemData = JSON.parse(jsonMatch[0]);
          console.log('\n✅ JSON解析成功:');
          console.log(JSON.stringify(problemData, null, 2));
          return problemData;
        } else {
          throw new Error('未找到有效的JSON格式');
        }
      } catch (parseError) {
        console.error('❌ JSON解析失败:', parseError.message);
        return null;
      }
    } else {
      throw new Error('API响应格式错误');
    }
  } catch (error) {
    console.error('❌ AI生成题目失败:', error.message);
    return null;
  }
}

// 主函数
async function main() {
  console.log('🧪 测试题目生成功能...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 测试DeepSeek API
  const apiSuccess = await testDeepSeekAPI();
  if (!apiSuccess) {
    console.error('❌ DeepSeek API连接失败，请检查API密钥');
    console.log('\n💡 请确保：');
    console.log('  1. API密钥正确');
    console.log('  2. 账户有足够的余额');
    console.log('  3. 网络连接正常');
    return;
  }
  
  // 3. 生成示例题目
  console.log('\n📝 生成示例题目...');
  const problemData = await generateSampleProblem();
  
  if (problemData) {
    console.log('\n🎉 题目生成成功！');
    console.log('现在可以运行完整的题目生成脚本了。');
  } else {
    console.log('\n❌ 题目生成失败');
  }
}

// 运行主函数
main().catch(console.error);
