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

// 获取所有标签
async function getAllTags() {
  try {
    console.log('正在获取所有标签...');
    const response = await api.get('/article/tags');
    
    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 获取到 ${response.data.data.length} 个标签`);
      return response.data.data;
    } else {
      console.error('❌ 获取标签失败:', response.data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ 获取标签出错:', error.message);
    return [];
  }
}

// 使用DeepSeek生成题目
async function generateProblem(tagName, tagId) {
  try {
    const prompt = `请为标签"${tagName}"生成一个编程题目。

要求：
1. 题目难度：简单到中等
2. 题目类型：算法题或编程实现题
3. 编程语言：Python
4. 题目描述要清晰，包含输入输出格式说明
5. 提供2个测试用例，其中1个必须是样例用例
6. 样例用例要简单易懂，能帮助理解题目
7. 非样例用例要能测试边界情况或复杂情况

请按照以下JSON格式返回：
{
  "title": "题目标题",
  "description": "题目描述，包含输入输出格式",
  "difficulty": "简单/中等/困难",
  "category": "算法/数据结构/字符串/数学/其他",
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
      console.log(`🤖 AI生成题目 (${tagName}):`, content.substring(0, 200) + '...');
      
      // 尝试解析JSON
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const problemData = JSON.parse(jsonMatch[0]);
          return problemData;
        } else {
          throw new Error('未找到有效的JSON格式');
        }
      } catch (parseError) {
        console.error(`JSON解析失败 (${tagName}):`, parseError.message);
        return null;
      }
    } else {
      throw new Error('API响应格式错误');
    }
  } catch (error) {
    console.error(`AI生成题目失败 (${tagName}):`, error.message);
    return null;
  }
}

// 创建题目
async function createProblem(problemData) {
  try {
    const response = await api.post('/api/oj/problems', {
      title: problemData.title,
      description: problemData.description,
      difficulty: problemData.difficulty,
      category: problemData.category,
      language: problemData.language,
      timeLimit: 1000, // 1秒
      memoryLimit: 128  // 128MB
    });

    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 题目创建成功: ${problemData.title} (ID: ${response.data.data.id})`);
      return response.data.data.id;
    } else {
      console.error('❌ 题目创建失败:', response.data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ 创建题目出错:', error.message);
    return null;
  }
}

// 添加测试用例
async function addTestCase(problemId, testCase) {
  try {
    const response = await api.post('/api/oj/testcases', {
      problemId: problemId,
      inputData: testCase.input,
      expectedOutput: testCase.output,
      isSample: testCase.isSample ? 1 : 0
    });

    if (response.data.code === 200) {
      console.log(`  ✅ 测试用例添加成功: ${testCase.isSample ? '样例' : '测试'}`);
      return true;
    } else {
      console.error(`  ❌ 测试用例添加失败:`, response.data.message);
      return false;
    }
  } catch (error) {
    console.error(`  ❌ 添加测试用例出错:`, error.message);
    return false;
  }
}

// 绑定标签到题目
async function bindTagToProblem(problemId, tagId) {
  try {
    const response = await api.post('/api/oj/problems/tag', {
      problemId: problemId,
      tagId: tagId
    });

    if (response.data.code === 200) {
      console.log(`  ✅ 标签绑定成功`);
      return true;
    } else {
      console.error(`  ❌ 标签绑定失败:`, response.data.message);
      return false;
    }
  } catch (error) {
    console.error(`  ❌ 绑定标签出错:`, error.message);
    return false;
  }
}

// 主函数
async function main() {
  console.log('🚀 开始根据标签生成题目...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 获取所有标签
  const tags = await getAllTags();
  if (tags.length === 0) {
    console.error('❌ 没有找到标签，程序退出');
    return;
  }
  
  // 3. 过滤出适合生成题目的标签
  const suitableTags = tags.filter(tag => 
    !tag.tagName.includes('技术文章') && 
    !tag.tagName.includes('编程教程') &&
    !tag.tagName.includes('基础') &&
    tag.tagName !== 'Python' && // 避免太通用的标签
    tag.tagName.length > 1 && // 过滤单字符标签
    !/^\d+$/.test(tag.tagName) && // 过滤纯数字标签
    !['C', 'D', 'node', 'p++', 'gggggggg'].includes(tag.tagName) // 过滤无意义标签
  );
  
  console.log(`\n📋 筛选出 ${suitableTags.length} 个适合生成题目的标签:`);
  suitableTags.forEach(tag => {
    console.log(`  - ${tag.tagName} (ID: ${tag.tagId})`);
  });
  
  // 4. 为每个标签生成题目
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < Math.min(5, suitableTags.length); i++) { // 限制生成5个题目
    const tag = suitableTags[i];
    console.log(`\n[${i + 1}/${Math.min(5, suitableTags.length)}] 处理标签: ${tag.tagName}`);
    
    // 生成题目
    const problemData = await generateProblem(tag.tagName, tag.tagId);
    if (!problemData) {
      console.log(`  ⏭️ 跳过标签 ${tag.tagName} (生成失败)`);
      failCount++;
      continue;
    }
    
    // 创建题目
    const problemId = await createProblem(problemData);
    if (!problemId) {
      console.log(`  ⏭️ 跳过标签 ${tag.tagName} (创建失败)`);
      failCount++;
      continue;
    }
    
    // 添加测试用例
    let testCaseSuccess = true;
    for (const testCase of problemData.testCases) {
      const success = await addTestCase(problemId, testCase);
      if (!success) {
        testCaseSuccess = false;
      }
    }
    
    if (!testCaseSuccess) {
      console.log(`  ⚠️ 部分测试用例添加失败`);
    }
    
    // 绑定标签
    const bindSuccess = await bindTagToProblem(problemId, tag.tagId);
    if (!bindSuccess) {
      console.log(`  ⚠️ 标签绑定失败`);
    }
    
    if (problemId) {
      successCount++;
    } else {
      failCount++;
    }
    
    // 添加延迟避免API限制
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n=====================================');
  console.log('🎉 题目生成完成！');
  console.log(`✅ 成功生成: ${successCount} 个题目`);
  console.log(`❌ 失败: ${failCount} 个标签`);
  console.log('\n💡 每个题目都包含:');
  console.log('  - 1个样例测试用例');
  console.log('  - 1个普通测试用例');
  console.log('  - 绑定到对应标签');
}

// 运行主函数
main().catch(console.error);
