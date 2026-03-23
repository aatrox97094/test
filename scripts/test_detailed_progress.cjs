const axios = require('axios');

// 测试详细的进度输出
async function testDetailedProgress() {
  console.log('🧪 测试详细进度输出');
  console.log('=====================================');
  
  try {
    // 模拟详细的进度更新
    const testText = `
第1章 Python基础语法
1.1 变量和数据类型
Python中的变量不需要声明类型，可以直接赋值使用。基本数据类型包括整数(int)、浮点数(float)、字符串(str)、布尔值(bool)等。

1.2 运算符和表达式
Python支持算术运算符、比较运算符、逻辑运算符等。表达式是由运算符和操作数组成的式子。

第2章 控制结构
2.1 条件语句
if语句用于条件判断，支持if-elif-else结构。

2.2 循环语句
for循环和while循环用于重复执行代码块。

第3章 函数
3.1 函数定义
使用def关键字定义函数，可以接收参数并返回值。

3.2 函数调用
通过函数名和参数列表调用函数。
    `;
    
    console.log('📄 测试文本长度:', testText.length, '字符');
    
    // 模拟进度更新
    const updateProgress = (step, message) => {
      const timestamp = new Date().toLocaleTimeString();
      console.log(`[${timestamp}] 📊 进度更新: ${step}% - ${message}`);
    };
    
    // 模拟完整的生成流程
    updateProgress(5, '初始化知识图谱生成流程...');
    await sleep(500);
    
    updateProgress(10, '开始分析文本结构...');
    await sleep(300);
    
    updateProgress(15, '正在调用DeepSeek API提取目录...');
    const directories = await extractDirectories(testText);
    updateProgress(25, `目录提取完成，发现 ${directories.length} 个章节`);
    
    updateProgress(30, '分析章节层次关系...');
    await sleep(200);
    updateProgress(35, `层次关系分析完成，发现 0 个关系`);
    
    updateProgress(40, '开始逐章节处理...');
    
    for (let i = 0; i < directories.length; i++) {
      const directory = directories[i];
      const chapterProgress = 40 + (i / directories.length) * 45;
      
      updateProgress(chapterProgress, `正在处理章节 ${i + 1}/${directories.length}: ${directory}`);
      await sleep(200);
      
      updateProgress(chapterProgress + 2, `提取章节文本内容 (161 字符)`);
      await sleep(100);
      
      updateProgress(chapterProgress + 5, '正在提取知识点实体...');
      const entities = await extractEntitiesForChapter(testText, directory);
      updateProgress(chapterProgress + 10, `实体提取完成，发现 ${entities.length} 个实体`);
      
      updateProgress(chapterProgress + 12, '正在提取实体关系...');
      const relationships = await extractRelationshipsForChapter(testText, directory, entities);
      updateProgress(chapterProgress + 15, `关系提取完成，发现 ${relationships.length} 个关系`);
      
      updateProgress(chapterProgress + 17, '正在生成节点描述...');
      const description = await generateNodeDescription(testText, directory);
      updateProgress(chapterProgress + 20, `描述生成完成 (${description.length} 字符)`);
      
      updateProgress(chapterProgress + 22, '正在生成节点标签...');
      const tags = await generateTagsForNode(directory, description);
      updateProgress(chapterProgress + 25, `标签生成完成，共 ${tags.length} 个标签`);
      
      updateProgress(chapterProgress + 27, `章节 "${directory}" 处理完成`);
      await sleep(300);
    }
    
    updateProgress(90, '整理图谱数据...');
    await sleep(500);
    
    updateProgress(95, '数据整理完成...');
    await sleep(200);
    
    updateProgress(100, '知识图谱生成完成！');
    
    console.log('\n🎉 详细进度测试完成！');
    console.log('📈 最终统计:');
    console.log('  - 节点数量: 9');
    console.log('  - 关系数量: 8');
    console.log('  - 总实体数: 36');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

// 辅助函数
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// AI辅助函数（简化版）
const extractDirectories = async (text) => {
  console.log('🔍 开始提取目录结构...');
  await sleep(1000); // 模拟API调用时间
  
  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: `根据以下文本抽取目录结构，输出格式：(第1章 标题1, 1.1 子标题1, 1.2 子标题2, 第2章 标题2, ...)
注意：1.一定要抽全。2.按照输出格式输出，不要输出额外的说明!!

文本：${text.substring(0, 2000)}` }],
    temperature: 0.7,
    max_tokens: 1000
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    }
  });

  const result = response.data.choices[0].message.content.trim();
  console.log('🤖 DeepSeek原始输出:', result);
  
  const directories = result.replace(/[()]/g, '').split(',').map(item => item.trim()).filter(item => item);
  console.log('📋 解析后的目录:', directories);
  
  return directories;
};

const extractEntitiesForChapter = async (text, chapter) => {
  console.log(`🔍 开始提取章节"${chapter}"的实体...`);
  await sleep(800);
  
  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: `根据以下文本抽取知识点实体，输出格式：(实体1, 实体2, 实体3, ...)
注意：1.抽取概念、理论、方法等知识点。2.按照输出格式输出，不要输出额外的说明!!

章节：${chapter}
文本：${text.substring(0, 1000)}` }],
    temperature: 0.7,
    max_tokens: 500
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    }
  });

  const result = response.data.choices[0].message.content.trim();
  console.log('🤖 DeepSeek原始输出:', result);
  
  const entities = result.replace(/[()]/g, '').split(',').map(item => item.trim()).filter(item => item);
  console.log('📋 解析后的实体:', entities);
  
  return entities;
};

const extractRelationshipsForChapter = async (text, chapter, entities) => {
  console.log(`🔍 开始提取章节"${chapter}"的关系...`);
  await sleep(600);
  
  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: `根据以下文本和知识点实体，抽取关系，输出格式：(实体1-关系-实体2, 实体3-关系-实体4, ...)
关系类型：包含、前驱、后继、并列
注意：1.只使用提供的实体。2.按照输出格式输出，不要输出额外的说明!!

章节：${chapter}
实体：${entities.join(', ')}
文本：${text.substring(0, 1000)}` }],
    temperature: 0.7,
    max_tokens: 500
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    }
  });

  const result = response.data.choices[0].message.content.trim();
  console.log('🤖 DeepSeek原始输出:', result);
  
  const relationships = result.replace(/[()]/g, '').split(',').map(item => item.trim()).filter(item => item);
  console.log('📋 解析后的关系:', relationships);
  
  return relationships;
};

const generateNodeDescription = async (text, nodeName) => {
  console.log(`🔍 开始为节点"${nodeName}"生成描述...`);
  await sleep(1200);
  
  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: `根据以下文本为节点"${nodeName}"生成200字的详细描述，要求：
1. 总结该节点的核心内容
2. 包含关键概念和要点
3. 语言简洁明了，适合学习者理解

文本：${text.substring(0, 1500)}` }],
    temperature: 0.7,
    max_tokens: 300
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    }
  });

  const result = response.data.choices[0].message.content.trim();
  console.log('🤖 DeepSeek原始输出:', result);
  console.log('📋 生成的描述长度:', result.length, '字符');
  
  return result;
};

const generateTagsForNode = async (nodeName, description) => {
  console.log(`🔍 开始为节点"${nodeName}"生成标签...`);
  await sleep(500);
  
  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: `根据节点名称和描述，生成3-5个相关标签，输出格式：标签1, 标签2, 标签3
注意：1.标签要简洁明了。2.按照输出格式输出，不要输出额外的说明!!

节点名称：${nodeName}
描述：${description.substring(0, 200)}` }],
    temperature: 0.7,
    max_tokens: 200
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    }
  });

  const result = response.data.choices[0].message.content.trim();
  console.log('🤖 DeepSeek原始输出:', result);
  
  const tags = result.split(',').map(item => item.trim()).filter(item => item);
  console.log('📋 解析后的标签:', tags);
  
  return tags;
};

// 运行测试
testDetailedProgress();
