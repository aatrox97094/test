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

// 题目模板
const problemTemplates = {
  '字符串': {
    title: '字符串反转',
    description: `## 题目描述
给定一个字符串，请将其反转后输出。

## 输入格式
一行字符串，长度不超过1000。

## 输出格式
反转后的字符串。

## 样例说明
- 样例1：输入 "hello"，输出 "olleh"
- 测试用例：输入 "Python"，输出 "nohtyP"`,
    difficulty: '简单',
    category: '字符串',
    language: 'Python',
    testCases: [
      {
        input: 'hello',
        output: 'olleh',
        isSample: true,
        description: '基本字符串反转'
      },
      {
        input: 'Python',
        output: 'nohtyP',
        isSample: false,
        description: '包含大写字母的字符串'
      }
    ]
  },
  '列表': {
    title: '列表元素求和',
    description: `## 题目描述
给定一个整数列表，计算所有元素的和。

## 输入格式
第一行包含一个整数n，表示列表长度。
第二行包含n个整数，用空格分隔。

## 输出格式
输出列表所有元素的和。

## 样例说明
- 样例1：输入 [1, 2, 3, 4, 5]，输出 15
- 测试用例：输入 [10, -5, 3, 0]，输出 8`,
    difficulty: '简单',
    category: '数据结构',
    language: 'Python',
    testCases: [
      {
        input: '5\n1 2 3 4 5',
        output: '15',
        isSample: true,
        description: '正数列表求和'
      },
      {
        input: '4\n10 -5 3 0',
        output: '8',
        isSample: false,
        description: '包含负数的列表'
      }
    ]
  },
  '函数': {
    title: '计算阶乘',
    description: `## 题目描述
编写一个函数计算n的阶乘。阶乘定义为：n! = n × (n-1) × (n-2) × ... × 1

## 输入格式
一个正整数n (1 ≤ n ≤ 10)

## 输出格式
输出n的阶乘。

## 样例说明
- 样例1：输入 5，输出 120 (5! = 5×4×3×2×1 = 120)
- 测试用例：输入 3，输出 6 (3! = 3×2×1 = 6)`,
    difficulty: '简单',
    category: '算法',
    language: 'Python',
    testCases: [
      {
        input: '5',
        output: '120',
        isSample: true,
        description: '计算5的阶乘'
      },
      {
        input: '3',
        output: '6',
        isSample: false,
        description: '计算3的阶乘'
      }
    ]
  },
  '循环结构': {
    title: '打印数字三角形',
    description: `## 题目描述
给定一个正整数n，打印一个数字三角形，第i行包含i个数字，从1到i。

## 输入格式
一个正整数n (1 ≤ n ≤ 10)

## 输出格式
输出数字三角形，每行数字用空格分隔。

## 样例说明
- 样例1：输入 4，输出：
  1
  1 2
  1 2 3
  1 2 3 4
- 测试用例：输入 3，输出：
  1
  1 2
  1 2 3`,
    difficulty: '简单',
    category: '算法',
    language: 'Python',
    testCases: [
      {
        input: '4',
        output: '1\n1 2\n1 2 3\n1 2 3 4',
        isSample: true,
        description: '4行数字三角形'
      },
      {
        input: '3',
        output: '1\n1 2\n1 2 3',
        isSample: false,
        description: '3行数字三角形'
      }
    ]
  },
  '异常处理': {
    title: '安全除法',
    description: `## 题目描述
编写一个程序，计算两个数的除法。如果除数为0，输出"除数不能为0"；否则输出除法结果（保留2位小数）。

## 输入格式
两个整数a和b，用空格分隔。

## 输出格式
如果b不为0，输出a/b的结果（保留2位小数）；否则输出"除数不能为0"。

## 样例说明
- 样例1：输入 "10 2"，输出 "5.00"
- 测试用例：输入 "5 0"，输出 "除数不能为0"`,
    difficulty: '简单',
    category: '异常处理',
    language: 'Python',
    testCases: [
      {
        input: '10 2',
        output: '5.00',
        isSample: true,
        description: '正常除法运算'
      },
      {
        input: '5 0',
        output: '除数不能为0',
        isSample: false,
        description: '除数为0的异常情况'
      }
    ]
  }
};

// 根据标签生成题目
function generateProblemFromTag(tagName) {
  // 根据标签名称匹配模板
  if (tagName.includes('字符串')) {
    return problemTemplates['字符串'];
  } else if (tagName.includes('列表')) {
    return problemTemplates['列表'];
  } else if (tagName.includes('函数')) {
    return problemTemplates['函数'];
  } else if (tagName.includes('循环')) {
    return problemTemplates['循环结构'];
  } else if (tagName.includes('异常')) {
    return problemTemplates['异常处理'];
  } else {
    // 默认使用字符串模板
    return problemTemplates['字符串'];
  }
}

// 创建题目
async function createProblem(problemData) {
  try {
    const response = await api.post('/api/oj/problems/create', {
      title: problemData.title,
      description: problemData.description,
      difficulty: problemData.difficulty,
      category: problemData.category,
      language: problemData.language
    });

    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 题目创建成功: ${problemData.title} (ID: ${response.data.data.problemId})`);
      return response.data.data.problemId;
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
    const response = await api.post('/api/oj/testcases/create', {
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
  console.log('🚀 开始根据标签生成题目（使用模板）...');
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
    !['C', 'D', 'node', 'p++', 'gggggggg'].includes(tag.tagName) && // 过滤无意义标签
    (tag.tagName.includes('字符串') || 
     tag.tagName.includes('列表') || 
     tag.tagName.includes('函数') || 
     tag.tagName.includes('循环') || 
     tag.tagName.includes('异常'))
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
    const problemData = generateProblemFromTag(tag.tagName);
    console.log(`  📝 生成题目: ${problemData.title}`);
    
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
    await new Promise(resolve => setTimeout(resolve, 1000));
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
