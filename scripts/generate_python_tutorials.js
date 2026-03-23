import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';
const MAX_CONCURRENT = 5; // 最大并发数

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

// 获取图谱列表
async function getGraphList() {
  try {
    console.log('正在获取图谱列表...');
    const response = await api.get(`/api/graph/list?user_id=${userId}`);
    
    if (response.data && response.data.data) {
      const pythonGraph = response.data.data.find(graph => graph.name === 'Python知识图谱');
      if (pythonGraph) {
        console.log(`找到Python知识图谱！图谱ID: ${pythonGraph.graph_id}`);
        return pythonGraph.graph_id;
      } else {
        console.error('未找到Python知识图谱');
        return null;
      }
    } else {
      console.error('获取图谱列表失败：', response.data);
      return null;
    }
  } catch (error) {
    console.error('获取图谱列表出错：', error.message);
    return null;
  }
}

// 获取图谱中的所有节点
async function getGraphNodes(graphId) {
  try {
    console.log('正在获取图谱节点...');
    const response = await api.get(`/api/graph/details?graph_id=${graphId}`);
    
    if (response.data && response.data.data && response.data.data.nodes) {
      console.log(`获取到 ${response.data.data.nodes.length} 个节点`);
      return response.data.data.nodes;
    } else {
      console.error('获取节点失败：', response.data);
      return [];
    }
  } catch (error) {
    console.error('获取节点出错：', error.message);
    return [];
  }
}

// 使用DeepSeek API生成节点描述
async function generateNodeDescription(nodeName, currentDescription) {
  try {
    const prompt = `请为Python编程概念"${nodeName}"生成一个详细的教程描述。

要求：
1. 使用Markdown格式，输出纯文本
2. 500-100字，内容要详细全面
3. 内容要通俗易懂，适合初学者
4. 必须包含以下结构：
   - 概念介绍（详细解释）
   - 基本语法和用法
   - 多个代码示例（使用\`\`\`python代码块格式）
   - 实际应用场景
   - 常见错误和注意事项
   - 进阶用法和技巧
   - 学习建议和练习建议

当前描述：${currentDescription}

请直接输出详细的Markdown格式教程内容，不要包含任何解释性文字：`;

    const response = await axios.post(DEEPSEEK_API_URL, {
      model: 'deepseek-coder',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的Python编程导师，擅长为初学者编写详细、全面的教程。请用中文回答，输出要详细且实用，使用Markdown格式。代码示例必须使用```python代码块格式。'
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
      return response.data.choices[0].message.content.trim();
    } else {
      throw new Error('API响应格式错误');
    }
  } catch (error) {
    console.error(`生成描述失败 (${nodeName}):`, error.message);
    return null;
  }
}

// 更新节点描述
async function updateNodeDescription(nodeId, nodeName, newDescription) {
  try {
    const response = await api.post('/api/graph/node/update', {
      node_id: nodeId,
      name: nodeName,
      description: newDescription
    });
    
    if (response.data && response.data.code === 200) {
      return true;
    } else {
      console.error(`更新节点描述失败 (ID: ${nodeId}):`, response.data);
      return false;
    }
  } catch (error) {
    console.error(`更新节点描述出错 (ID: ${nodeId}):`, error.message);
    return false;
  }
}

// 处理单个节点
async function processNode(node, index, total) {
  console.log(`\n[${index + 1}/${total}] 开始处理: ${node.name} (ID: ${node.node_id})`);
  
  try {
    // 生成新描述
    const newDescription = await generateNodeDescription(node.name, node.description);
    
    if (newDescription) {
      console.log(`✅ 描述生成成功 (${newDescription.length} 字符)`);
      
      // 更新节点描述
      const updateSuccess = await updateNodeDescription(node.node_id, node.name, newDescription);
      
      if (updateSuccess) {
        console.log(`✅ 节点 "${node.name}" 更新成功！`);
        return { success: true, nodeId: node.node_id, nodeName: node.name };
      } else {
        console.log(`❌ 节点 "${node.name}" 更新失败！`);
        return { success: false, nodeId: node.node_id, nodeName: node.name, error: '更新失败' };
      }
    } else {
      console.log(`❌ 节点 "${node.name}" 描述生成失败！`);
      return { success: false, nodeId: node.node_id, nodeName: node.name, error: '生成失败' };
    }
  } catch (error) {
    console.error(`处理节点 "${node.name}" 时出错:`, error.message);
    return { success: false, nodeId: node.node_id, nodeName: node.name, error: error.message };
  }
}

// 并发控制函数
async function processNodesConcurrently(nodes) {
  const results = [];
  const chunks = [];
  const chunkSize = Math.ceil(nodes.length / MAX_CONCURRENT);
  
  // 将节点分组
  for (let i = 0; i < nodes.length; i += chunkSize) {
    chunks.push(nodes.slice(i, i + chunkSize));
  }
  
  console.log(`\n使用 ${chunks.length} 个并发组处理 ${nodes.length} 个节点...`);
  console.log('=====================================');
  
  // 处理每个组
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`\n处理第 ${i + 1}/${chunks.length} 组 (${chunk.length} 个节点)`);
    
    // 并发处理当前组的所有节点
    const chunkPromises = chunk.map((node, nodeIndex) => 
      processNode(node, i * chunkSize + nodeIndex, nodes.length)
    );
    
    // 等待当前组完成
    const chunkResults = await Promise.allSettled(chunkPromises);
    
    // 处理结果
    chunkResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        const node = chunk[index];
        console.error(`节点 "${node.name}" 处理异常:`, result.reason);
        results.push({ 
          success: false, 
          nodeId: node.node_id, 
          nodeName: node.name, 
          error: result.reason.message 
        });
      }
    });
    
    // 组间延迟
    if (i < chunks.length - 1) {
      console.log('等待2秒后处理下一组...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  return results;
}

// 主函数
async function main() {
  console.log('🚀 开始为Python知识图谱生成详细教程描述...');
  console.log(`⚡ 最大并发数: ${MAX_CONCURRENT}`);
  console.log('=====================================');
  
  const startTime = Date.now();
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ 登录失败，程序退出');
    return;
  }
  
  // 2. 获取图谱
  const graphId = await getGraphList();
  if (!graphId) {
    console.error('❌ 获取图谱失败，程序退出');
    return;
  }
  
  // 3. 获取节点列表
  const nodes = await getGraphNodes(graphId);
  if (nodes.length === 0) {
    console.error('❌ 未找到节点，程序退出');
    return;
  }
  
  // 4. 并发处理节点
  const results = await processNodesConcurrently(nodes);
  
  // 5. 统计结果
  const endTime = Date.now();
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;
  const failedNodes = results.filter(r => !r.success);
  
  console.log('\n=====================================');
  console.log('🎉 所有节点处理完成！');
  console.log(`✅ 成功: ${successCount} 个节点`);
  console.log(`❌ 失败: ${failCount} 个节点`);
  console.log(`📊 总计: ${nodes.length} 个节点`);
  console.log(`⏱️  耗时: ${Math.round((endTime - startTime) / 1000)} 秒`);
  
  if (failedNodes.length > 0) {
    console.log('\n❌ 失败的节点:');
    failedNodes.forEach(node => {
      console.log(`   - ${node.nodeName} (ID: ${node.nodeId}): ${node.error}`);
    });
  }
  
  console.log('\n✨ 建议检查失败的节点，可能需要手动处理。');
}

// 运行主函数
main().catch(console.error);

