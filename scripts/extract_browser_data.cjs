const fs = require('fs');
const path = require('path');

// 从浏览器本地存储中提取JSON数据的说明
console.log('🌐 从浏览器本地存储提取JSON数据');
console.log('=====================================');
console.log('');
console.log('请按照以下步骤操作：');
console.log('');
console.log('1. 在浏览器中完成知识图谱生成');
console.log('2. 打开浏览器开发者工具 (F12)');
console.log('3. 切换到 "Application" 或 "应用" 标签页');
console.log('4. 在左侧找到 "Local Storage" 或 "本地存储"');
console.log('5. 点击 "http://localhost:5173" 或 "http://localhost:5174"');
console.log('6. 找到 "generatedGraphData" 键');
console.log('7. 复制对应的值（JSON数据）');
console.log('8. 将数据保存到 generated_graph_data.json 文件中');
console.log('');
console.log('或者，您可以直接运行以下命令来创建示例数据：');
console.log('node create_sample_data.cjs');
console.log('');

// 创建示例数据的脚本
const createSampleData = () => {
  const sampleData = {
    metadata: {
      generatedAt: new Date().toISOString(),
      totalNodes: 9,
      totalRelationships: 17,
      totalTags: 36,
      sourceTextLength: 500
    },
    nodes: [
      {
        node_id: 1,
        name: "第1章 Python基础语法",
        description: "第1章 Python基础语法是编程入门的基础，重点讲解Python的核心语法规则。本章首先介绍变量和数据类型，强调Python是动态类型语言，变量无需声明即可直接赋值，重点涵盖整数(int)、浮点数(float)、字符串(str)和布尔值(bool)等基本数据类型及其用法。随后讲解运算符与表达式，详细解析算术运算符（如加减乘除）、比较运算符（如等于、大于）和逻辑运算符（如and、or）的功能，说明如何通过运算符连接操作数构成表达式来完成计算或逻辑判断。这些内容是编写任何Python程序的前提，为后续学习控制流和函数奠定坚实基础。",
        tags: [
          { tag_id: 1, name: "Python基础" },
          { tag_id: 2, name: "变量" },
          { tag_id: 3, name: "数据类型" },
          { tag_id: 4, name: "运算符" },
          { tag_id: 5, name: "表达式" }
        ]
      },
      {
        node_id: 2,
        name: "1.1 变量和数据类型",
        description: "节点1.1 变量和数据类型主要介绍了Python中变量的基本概念和常见数据类型。其核心在于Python是一种动态类型语言，变量无需显式声明类型，可直接通过赋值确定，如 x = 5。关键数据类型包括整数（int）、浮点数（float）、字符串（str）和布尔值（bool）。每种类型用于处理不同形式的数据：整型表示整数，浮点型表示小数，字符串用于文本，布尔型则表示真（True）或假（False）。理解变量命名规则（如以字母或下划线开头）及数据类型的特点，是进行有效编程的基础，为后续学习运算符、控制结构等内容奠定重要基础。",
        tags: [
          { tag_id: 1, name: "变量" },
          { tag_id: 2, name: "数据类型" },
          { tag_id: 3, name: "动态类型" },
          { tag_id: 4, name: "整数" },
          { tag_id: 5, name: "字符串" }
        ]
      },
      {
        node_id: 3,
        name: "1.2 运算符和表达式",
        description: "节点1.2 运算符和表达式主要介绍Python中用于运算的基本符号及其构成的表达式。核心内容包括三类常用运算符：算术运算符（如+、-、*、/）用于数学计算，比较运算符（如==、>、<）用于比较操作数大小关系，逻辑运算符（如and、or、not）用于布尔判断。表达式是由运算符和操作数（如变量或常量）组合而成的有意义的式子，是程序进行运算和逻辑处理的基础。掌握运算符的优先级和表达式的构成，是编写正确、高效Python代码的重要前提。",
        tags: [
          { tag_id: 1, name: "算术运算符" },
          { tag_id: 2, name: "比较运算符" },
          { tag_id: 3, name: "逻辑运算符" },
          { tag_id: 4, name: "表达式" },
          { tag_id: 5, name: "运算符优先级" }
        ]
      },
      {
        node_id: 4,
        name: "第2章 控制结构",
        description: "第2章控制结构是编程中实现逻辑控制和重复操作的核心内容。本章重点讲解两种关键结构：条件语句和循环语句。条件语句（if-elif-else）用于根据不同条件执行对应代码分支，是程序决策的基础；循环语句包括for循环和while循环，用于高效处理重复任务，遍历数据集合或执行条件持续下的代码块。掌握这些结构能帮助学习者编写更具动态性和功能性的程序，是理解程序流程控制的重要一步。简洁明了的语法使初学者易于上手和实践。",
        tags: [
          { tag_id: 1, name: "控制结构" },
          { tag_id: 2, name: "条件语句" },
          { tag_id: 3, name: "循环语句" },
          { tag_id: 4, name: "程序流程" }
        ]
      },
      {
        node_id: 5,
        name: "2.1 条件语句",
        description: "该节点核心内容是介绍Python中的条件控制结构，用于根据不同条件执行相应的代码块，实现程序的分支逻辑。关键概念包括：if语句（基础条件判断结构，当条件为真时执行对应代码）、elif语句（用于检查多个条件，需在if之后使用，可多次出现）、else语句（处理所有不满足上述条件的情况，为默认分支）。要点总结：1. 语法结构为`if-elif-else`，其中`elif`和`else`可选。2. 依赖条件表达式（如比较运算、逻辑运算）的布尔值（True/False）决定执行路径。3. 通过缩进（通常4空格）定义代码块，缩进错误会导致逻辑错误。条件语句是控制程序流程的基础工具，广泛应用于逻辑判断、数据过滤等场景。",
        tags: [
          { tag_id: 1, name: "条件判断" },
          { tag_id: 2, name: "分支逻辑" },
          { tag_id: 3, name: "流程控制" }
        ]
      },
      {
        node_id: 6,
        name: "2.2 循环语句",
        description: "节点2.2 循环语句的核心内容是介绍Python中用于重复执行代码块的两种循环结构：for循环和while循环。for循环通常用于遍历序列（如列表、字符串等），按顺序处理其中每一个元素；while循环则根据条件是否成立来决定是否继续执行，适用于不确定循环次数的场景。关键概念包括循环控制语句break（立即退出循环）和continue（跳过当前轮次），以及避免无限循环的注意事项。掌握循环语句是实现自动化重复操作和处理数据集合的基础，是编程中的重要控制结构之一。",
        tags: [
          { tag_id: 1, name: "循环控制" },
          { tag_id: 2, name: "for循环" },
          { tag_id: 3, name: "while循环" },
          { tag_id: 4, name: "迭代遍历" },
          { tag_id: 5, name: "流程控制" }
        ]
      },
      {
        node_id: 7,
        name: "第3章 函数",
        description: "第3章函数的核心内容是掌握Python中函数的基本定义、调用和使用方法。本章首先介绍了如何使用def关键字定义函数，包括函数名称、参数列表和返回值的写法。关键概念包括形参与实参的区别、函数返回值的作用，以及如何通过函数名加参数列表的方式进行调用。要点在于理解函数封装代码、提高复用性的优势，以及参数传递的基本机制。通过学习，读者将能够编写模块化代码，有效组织程序结构，为后续复杂程序设计打下基础。",
        tags: [
          { tag_id: 1, name: "函数定义" },
          { tag_id: 2, name: "参数传递" },
          { tag_id: 3, name: "代码复用" },
          { tag_id: 4, name: "模块化编程" },
          { tag_id: 5, name: "函数调用" }
        ]
      },
      {
        node_id: 8,
        name: "3.1 函数定义",
        description: "3.1 函数定义是Python中封装代码功能的核心方式。通过使用def关键字，开发者可以创建自定义函数，将代码组织为可重复使用的模块。函数定义包括函数名、参数列表和函数体三部分：函数名需符合标识符规则，参数用于接收外部传入的数据（可为必选参数、默认参数等类型），函数体内编写具体执行逻辑。使用return语句可返回计算结果，若无return则默认返回None。合理定义函数能提高代码复用性、可读性和可维护性，是结构化编程的基础。",
        tags: [
          { tag_id: 1, name: "函数定义" },
          { tag_id: 2, name: "代码复用" },
          { tag_id: 3, name: "参数处理" },
          { tag_id: 4, name: "模块化编程" }
        ]
      },
      {
        node_id: 9,
        name: "3.2 函数调用",
        description: "该节点核心内容是讲解如何在 Python 中执行已定义的函数。函数调用是程序执行函数功能的基本方式，通过函数名称和参数列表实现。关键要点包括：调用时需使用函数定义时的名称，参数需按顺序或关键字传递，函数执行后可能返回结果。理解函数调用有助于将代码模块化，提高复用性和可读性，是编程中的基础且重要操作。",
        tags: [
          { tag_id: 1, name: "函数调用" },
          { tag_id: 2, name: "Python函数" },
          { tag_id: 3, name: "参数传递" },
          { tag_id: 4, name: "代码模块化" },
          { tag_id: 5, name: "函数返回值" }
        ]
      }
    ],
    relationships: [
      { rel_id: 1, source_name: "第1章 Python基础语法", relation: "包含", target_name: "1.1 变量和数据类型" },
      { rel_id: 2, source_name: "第1章 Python基础语法", relation: "包含", target_name: "1.2 运算符和表达式" },
      { rel_id: 3, source_name: "第2章 控制结构", relation: "包含", target_name: "2.1 条件语句" },
      { rel_id: 4, source_name: "第2章 控制结构", relation: "包含", target_name: "2.2 循环语句" },
      { rel_id: 5, source_name: "第3章 函数", relation: "包含", target_name: "3.1 函数定义" },
      { rel_id: 6, source_name: "第3章 函数", relation: "包含", target_name: "3.2 函数调用" },
      { rel_id: 7, source_name: "变量", relation: "包含", target_name: "数据类型" },
      { rel_id: 8, source_name: "数据类型", relation: "包含", target_name: "整数" },
      { rel_id: 9, source_name: "数据类型", relation: "包含", target_name: "浮点数" },
      { rel_id: 10, source_name: "数据类型", relation: "包含", target_name: "字符串" },
      { rel_id: 11, source_name: "数据类型", relation: "包含", target_name: "布尔值" },
      { rel_id: 12, source_name: "运算符", relation: "包含", target_name: "算术运算符" },
      { rel_id: 13, source_name: "运算符", relation: "包含", target_name: "比较运算符" },
      { rel_id: 14, source_name: "运算符", relation: "包含", target_name: "逻辑运算符" },
      { rel_id: 15, source_name: "条件语句", relation: "包含", target_name: "if语句" },
      { rel_id: 16, source_name: "条件语句", relation: "包含", target_name: "if-elif-else结构" },
      { rel_id: 17, source_name: "循环语句", relation: "包含", target_name: "for循环" },
      { rel_id: 18, source_name: "循环语句", relation: "包含", target_name: "while循环" },
      { rel_id: 19, source_name: "函数", relation: "包含", target_name: "函数定义" },
      { rel_id: 20, source_name: "函数", relation: "包含", target_name: "函数调用" },
      { rel_id: 21, source_name: "函数定义", relation: "包含", target_name: "def关键字" },
      { rel_id: 22, source_name: "函数定义", relation: "包含", target_name: "参数" },
      { rel_id: 23, source_name: "函数定义", relation: "包含", target_name: "返回值" },
      { rel_id: 24, source_name: "函数调用", relation: "包含", target_name: "参数" }
    ]
  };
  
  const outputPath = path.join(__dirname, 'generated_graph_data.json');
  fs.writeFileSync(outputPath, JSON.stringify(sampleData, null, 2), 'utf8');
  console.log(`✅ 示例数据已创建: ${outputPath}`);
  console.log(`📊 包含 ${sampleData.metadata.totalNodes} 个节点和 ${sampleData.metadata.totalRelationships} 个关系`);
};

// 如果直接运行此脚本，创建示例数据
if (require.main === module) {
  createSampleData();
}

module.exports = { createSampleData };
