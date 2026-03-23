const axios = require('axios');

// 测试导入教材功能
async function testImportTextbook() {
  console.log('🧪 测试导入教材功能');
  console.log('=====================================');
  
  try {
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginResponse = await axios.post('http://localhost:8080/user/login?userName=Admin&userPassword=123456');
    
    if (loginResponse.data.code !== 200) {
      throw new Error('登录失败');
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功');
    
    // 2. 模拟文本内容（模拟教材内容）
    const sampleText = `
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
    
    console.log('\n2. 测试AI知识图谱生成...');
    console.log('样本文本长度:', sampleText.length, '字符');
    
    // 3. 测试目录提取
    console.log('\n3. 测试目录提取...');
    const directories = await extractDirectories(sampleText);
    console.log('提取的目录:', directories);
    
    // 4. 测试层次关系提取
    console.log('\n4. 测试层次关系提取...');
    const relationships = extractHierarchyRelationships(directories);
    console.log('层次关系:', relationships);
    
    // 5. 测试实体提取
    console.log('\n5. 测试实体提取...');
    const chapterText = extractChapterText(sampleText, '第1章 Python基础语法');
    console.log('章节文本长度:', chapterText.length);
    
    const entities = await extractEntitiesForChapter(chapterText, '第1章 Python基础语法');
    console.log('提取的实体:', entities);
    
    // 6. 测试关系提取
    console.log('\n6. 测试关系提取...');
    const entityRelationships = await extractRelationshipsForChapter(chapterText, '第1章 Python基础语法', entities);
    console.log('实体关系:', entityRelationships);
    
    // 7. 测试节点描述生成
    console.log('\n7. 测试节点描述生成...');
    const description = await generateNodeDescription(chapterText, '第1章 Python基础语法');
    console.log('生成的描述:', description);
    
    // 8. 测试标签生成
    console.log('\n8. 测试标签生成...');
    const tags = await generateTagsForNode('第1章 Python基础语法', description);
    console.log('生成的标签:', tags);
    
    console.log('\n🎉 导入教材功能测试完成！');
    console.log('=====================================');
    console.log('功能总结:');
    console.log('- ✅ 目录结构提取');
    console.log('- ✅ 层次关系分析');
    console.log('- ✅ 知识点实体提取');
    console.log('- ✅ 实体关系抽取');
    console.log('- ✅ 节点描述生成');
    console.log('- ✅ 标签自动生成');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('API响应:', error.response.data);
    }
  }
}

// AI辅助函数
const extractDirectories = async (text) => {
  const prompt = `根据以下文本抽取目录结构，输出格式：(第1章 标题1, 1.1 子标题1, 1.2 子标题2, 第2章 标题2, ...)
注意：1.一定要抽全。2.按照输出格式输出，不要输出额外的说明!!

文本：${text.substring(0, 2000)}`;

  console.log('🔍 开始提取目录结构...');
  console.log('📝 提示词:', prompt);

  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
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

const extractHierarchyRelationships = (directories) => {
  const relationships = [];
  
  for (let i = 0; i < directories.length; i++) {
    for (let j = i + 1; j < directories.length; j++) {
      const parent = directories[i];
      const child = directories[j];
      
      if (child.startsWith(parent.split(' ')[0]) && parent !== child) {
        relationships.push(`${parent}-包含-${child}`);
      }
    }
  }
  
  return relationships;
};

const extractChapterText = (text, chapter) => {
  const startIndex = text.indexOf(chapter);
  if (startIndex === -1) return '';
  
  const nextChapterIndex = text.indexOf('\n第', startIndex + 1);
  const endIndex = nextChapterIndex === -1 ? text.length : nextChapterIndex;
  
  return text.substring(startIndex, endIndex);
};

const extractEntitiesForChapter = async (text, chapter) => {
  const prompt = `根据以下文本抽取知识点实体，输出格式：(实体1, 实体2, 实体3, ...)
注意：1.抽取概念、理论、方法等知识点。2.按照输出格式输出，不要输出额外的说明!!

章节：${chapter}
文本：${text.substring(0, 1000)}`;

  console.log(`🔍 开始提取章节"${chapter}"的实体...`);
  console.log('📝 提示词:', prompt);

  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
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
  const prompt = `根据以下文本和知识点实体，抽取关系，输出格式：(实体1-关系-实体2, 实体3-关系-实体4, ...)
关系类型：包含、前驱、后继、并列
注意：1.只使用提供的实体。2.按照输出格式输出，不要输出额外的说明!!

章节：${chapter}
实体：${entities.join(', ')}
文本：${text.substring(0, 1000)}`;

  console.log(`🔍 开始提取章节"${chapter}"的关系...`);
  console.log('📝 提示词:', prompt);

  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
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
  const prompt = `根据以下文本为节点"${nodeName}"生成200字的详细描述，要求：
1. 总结该节点的核心内容
2. 包含关键概念和要点
3. 语言简洁明了，适合学习者理解

文本：${text.substring(0, 1500)}`;

  console.log(`🔍 开始为节点"${nodeName}"生成描述...`);
  console.log('📝 提示词:', prompt);

  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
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
  const prompt = `根据节点名称和描述，生成3-5个相关标签，输出格式：标签1, 标签2, 标签3
注意：1.标签要简洁明了。2.按照输出格式输出，不要输出额外的说明!!

节点名称：${nodeName}
描述：${description.substring(0, 200)}`;

  console.log(`🔍 开始为节点"${nodeName}"生成标签...`);
  console.log('📝 提示词:', prompt);

  const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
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
testImportTextbook();
