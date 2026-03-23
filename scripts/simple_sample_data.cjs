const fs = require('fs');
const path = require('path');

// 创建简单的示例数据
const createSimpleSampleData = () => {
  const sampleData = {
    metadata: {
      generatedAt: new Date().toISOString(),
      totalNodes: 5,
      totalRelationships: 4,
      totalTags: 15,
      sourceTextLength: 300
    },
    nodes: [
      {
        node_id: 1,
        name: "第1章 Python基础语法",
        description: "Python基础语法是编程入门的基础，重点讲解Python的核心语法规则。",
        tags: [
          { tag_id: 1, name: "Python基础" },
          { tag_id: 2, name: "变量" },
          { tag_id: 3, name: "数据类型" }
        ]
      },
      {
        node_id: 2,
        name: "1.1 变量和数据类型",
        description: "介绍Python中变量的基本概念和常见数据类型。",
        tags: [
          { tag_id: 1, name: "变量" },
          { tag_id: 2, name: "数据类型" },
          { tag_id: 3, name: "动态类型" }
        ]
      },
      {
        node_id: 3,
        name: "1.2 运算符和表达式",
        description: "介绍Python中用于运算的基本符号及其构成的表达式。",
        tags: [
          { tag_id: 1, name: "运算符" },
          { tag_id: 2, name: "表达式" },
          { tag_id: 3, name: "算术运算符" }
        ]
      },
      {
        node_id: 4,
        name: "第2章 控制结构",
        description: "编程中实现逻辑控制和重复操作的核心内容。",
        tags: [
          { tag_id: 1, name: "控制结构" },
          { tag_id: 2, name: "条件语句" },
          { tag_id: 3, name: "循环语句" }
        ]
      },
      {
        node_id: 5,
        name: "2.1 条件语句",
        description: "介绍Python中的条件控制结构，用于根据不同条件执行相应的代码块。",
        tags: [
          { tag_id: 1, name: "条件判断" },
          { tag_id: 2, name: "分支逻辑" },
          { tag_id: 3, name: "流程控制" }
        ]
      }
    ],
    relationships: [
      { rel_id: 1, source_name: "第1章 Python基础语法", relation: "包含", target_name: "1.1 变量和数据类型" },
      { rel_id: 2, source_name: "第1章 Python基础语法", relation: "包含", target_name: "1.2 运算符和表达式" },
      { rel_id: 3, source_name: "第2章 控制结构", relation: "包含", target_name: "2.1 条件语句" },
      { rel_id: 4, source_name: "变量", relation: "包含", target_name: "数据类型" }
    ]
  };
  
  const outputPath = path.join(__dirname, 'generated_graph_data.json');
  fs.writeFileSync(outputPath, JSON.stringify(sampleData, null, 2), 'utf8');
  console.log(`✅ 简单示例数据已创建: ${outputPath}`);
  console.log(`📊 包含 ${sampleData.metadata.totalNodes} 个节点和 ${sampleData.metadata.totalRelationships} 个关系`);
  
  return sampleData;
};

// 如果直接运行此脚本，创建示例数据
if (require.main === module) {
  createSimpleSampleData();
}

module.exports = { createSimpleSampleData };
