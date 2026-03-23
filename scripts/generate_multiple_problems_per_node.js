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

// 获取所有图谱
async function getAllGraphs() {
  try {
    console.log('正在获取所有图谱...');
    const response = await api.get(`/api/graph/list?user_id=${userId}`);
    
    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 获取到 ${response.data.data.length} 个图谱`);
      return response.data.data;
    } else {
      console.error('❌ 获取图谱失败:', response.data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ 获取图谱出错:', error.message);
    return [];
  }
}

// 获取图谱详情（包含节点）
async function getGraphDetails(graphId) {
  try {
    console.log(`正在获取图谱 ${graphId} 的详情...`);
    const response = await api.get(`/api/graph/details?graph_id=${graphId}`);
    
    if (response.data.code === 200 && response.data.data) {
      console.log(`✅ 获取到图谱详情，包含 ${response.data.data.nodes?.length || 0} 个节点`);
      return response.data.data;
    } else {
      console.error('❌ 获取图谱详情失败:', response.data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ 获取图谱详情出错:', error.message);
    return null;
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
async function generateProblemFromNode(nodeName, nodeDescription, nodeTags, problemNumber) {
  try {
    const tagNames = nodeTags.map(tag => tag.name).join('、');
    
    const prompt = `请为Python知识点"${nodeName}"生成第${problemNumber}个编程题目。

知识点描述：${nodeDescription}
相关标签：${tagNames}

要求：
1. 题目难度：简单到中等
2. 题目类型：算法题或编程实现题
3. 编程语言：Python
4. 题目描述要清晰，包含输入输出格式说明
5. 提供2个测试用例，其中1个必须是样例用例
6. 样例用例要简单易懂，能帮助理解题目
7. 非样例用例要能测试边界情况或复杂情况
8. 题目要体现"${nodeName}"这个知识点的核心概念
9. 这是第${problemNumber}个题目，请确保与之前生成的题目内容不同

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
          content: '你是一个专业的编程题目生成专家，擅长根据Python知识点生成高质量的编程题目。请用中文回答，严格按照JSON格式返回。'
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
      console.log(`🤖 AI生成题目 (${nodeName} - 第${problemNumber}题):`, content.substring(0, 200) + '...');
      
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
        console.error(`JSON解析失败 (${nodeName} - 第${problemNumber}题):`, parseError.message);
        return null;
      }
    } else {
      throw new Error('API响应格式错误');
    }
  } catch (error) {
    console.error(`AI生成题目失败 (${nodeName} - 第${problemNumber}题):`, error.message);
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
async function bindTagToProblem(problemId, tagIds, problemDetails) {
  try {
    const response = await api.put(`/api/oj/problems/${problemId}`, {
      id: problemId,
      title: problemDetails.title,
      description: problemDetails.description,
      difficulty: problemDetails.difficulty,
      category: problemDetails.category,
      language: problemDetails.language,
      timeLimit: problemDetails.timeLimit,
      memoryLimit: problemDetails.memoryLimit,
      tagIds: tagIds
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

// 为单个节点生成多个题目
async function generateProblemsForNode(node, tagMap, nodeIndex, totalNodes) {
  console.log(`\n[${nodeIndex}/${totalNodes}] 处理节点: ${node.name}`);
  
  const problemsPerNode = Math.floor(Math.random() * 2) + 1; // 随机生成1-2个题目
  console.log(`  📝 计划为节点生成 ${problemsPerNode} 个题目`);
  
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 1; i <= problemsPerNode; i++) {
    console.log(`\n  [${i}/${problemsPerNode}] 生成第 ${i} 个题目...`);
    
    // 生成题目
    const problemData = await generateProblemFromNode(node.name, node.description, node.tags, i);
    if (!problemData) {
      console.log(`    ⏭️ 跳过第 ${i} 个题目 (生成失败)`);
      failCount++;
      continue;
    }
    
    // 创建题目
    const problemId = await createProblem(problemData);
    if (!problemId) {
      console.log(`    ⏭️ 跳过第 ${i} 个题目 (创建失败)`);
      failCount++;
      continue;
    }
    
    // 获取题目详情用于标签绑定
    let problemDetails = null;
    try {
      const detailResponse = await api.get(`/api/oj/problems/${problemId}`);
      if (detailResponse.data.code === 200 && detailResponse.data.data) {
        problemDetails = detailResponse.data.data;
      }
    } catch (error) {
      console.log(`    ⚠️ 获取题目详情失败: ${error.message}`);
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
      console.log(`    ⚠️ 部分测试用例添加失败`);
    }
    
    // 绑定标签
    const tagIds = [];
    for (const nodeTag of node.tags) {
      const tagId = tagMap.get(nodeTag.name);
      if (tagId) {
        tagIds.push(tagId);
      }
    }
    
    if (tagIds.length > 0 && problemDetails) {
      const bindSuccess = await bindTagToProblem(problemId, tagIds, problemDetails);
      if (!bindSuccess) {
        console.log(`    ⚠️ 标签绑定失败`);
      }
    } else if (tagIds.length === 0) {
      console.log(`    ⚠️ 没有找到对应的标签ID`);
    } else {
      console.log(`    ⚠️ 无法获取题目详情，跳过标签绑定`);
    }
    
    if (problemId) {
      successCount++;
    } else {
      failCount++;
    }
    
    // 添加延迟避免API限制
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  
  console.log(`  📊 节点 ${node.name} 完成: 成功 ${successCount} 个，失败 ${failCount} 个`);
  return { successCount, failCount };
}

// 主函数
async function main() {
  console.log('🚀 开始为每个节点生成1-2个题目...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 获取所有图谱
  const graphs = await getAllGraphs();
  if (graphs.length === 0) {
    console.error('❌ 没有找到图谱，程序退出');
    return;
  }
  
  // 3. 找到Python知识图谱
  const pythonGraph = graphs.find(graph => 
    graph.name && graph.name.includes('Python') && graph.name.includes('知识图谱')
  );
  
  if (!pythonGraph) {
    console.error('❌ 没有找到Python知识图谱，程序退出');
    console.log('可用图谱:', graphs.map(g => g.name));
    return;
  }
  
  console.log(`\n📊 找到Python知识图谱: ${pythonGraph.name} (ID: ${pythonGraph.graph_id})`);
  
  // 4. 获取图谱详情
  const graphDetails = await getGraphDetails(pythonGraph.graph_id);
  if (!graphDetails || !graphDetails.nodes) {
    console.error('❌ 获取图谱节点失败，程序退出');
    return;
  }
  
  console.log(`\n📋 图谱包含 ${graphDetails.nodes.length} 个节点`);
  
  // 5. 获取所有标签
  const allTags = await getAllTags();
  const tagMap = new Map(allTags.map(tag => [tag.tagName, tag.tagId]));
  
  // 6. 筛选有标签的节点
  const nodesWithTags = graphDetails.nodes.filter(node => 
    node.tags && node.tags.length > 0
  );
  
  console.log(`\n🎯 筛选出 ${nodesWithTags.length} 个有标签的节点`);
  
  // 7. 为每个节点生成题目
  let totalSuccess = 0;
  let totalFail = 0;
  let processedNodes = 0;
  
  for (const node of nodesWithTags) {
    processedNodes++;
    const result = await generateProblemsForNode(node, tagMap, processedNodes, nodesWithTags.length);
    totalSuccess += result.successCount;
    totalFail += result.failCount;
    
    // 节点间延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n=====================================');
  console.log('🎉 题目生成完成！');
  console.log(`✅ 总成功: ${totalSuccess} 个题目`);
  console.log(`❌ 总失败: ${totalFail} 个题目`);
  console.log(`📊 处理节点: ${processedNodes} 个`);
  console.log('\n💡 每个题目都包含:');
  console.log('  - 1个样例测试用例');
  console.log('  - 1个普通测试用例');
  console.log('  - 绑定到节点的所有标签');
  console.log('\n📊 题目基于Python知识图谱节点生成，确保知识点覆盖全面！');
}

// 运行主函数
main().catch(console.error);
