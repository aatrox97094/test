const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 导入生成的图谱数据到可视化系统
async function importGeneratedGraph() {
  console.log('🚀 开始导入生成的图谱数据');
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
    
    // 2. 读取生成的JSON数据
    console.log('\n2. 读取生成的JSON数据...');
    const jsonDataPath = path.join(__dirname, 'generated_graph_data.json');
    
    let graphData;
    if (fs.existsSync(jsonDataPath)) {
      const jsonContent = fs.readFileSync(jsonDataPath, 'utf8');
      graphData = JSON.parse(jsonContent);
      console.log('✅ 从文件读取JSON数据成功');
    } else {
      // 如果没有文件，使用示例数据
      console.log('⚠️ 未找到JSON文件，使用示例数据');
      graphData = {
        metadata: {
          generatedAt: new Date().toISOString(),
          totalNodes: 3,
          totalRelationships: 2,
          totalTags: 9,
          sourceTextLength: 500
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
          }
        ],
        relationships: [
          {
            rel_id: 1,
            source_name: "第1章 Python基础语法",
            relation: "包含",
            target_name: "1.1 变量和数据类型"
          },
          {
            rel_id: 2,
            source_name: "第1章 Python基础语法",
            relation: "包含",
            target_name: "1.2 运算符和表达式"
          }
        ]
      };
    }
    
    console.log('📊 数据统计:');
    console.log('  - 节点数量:', graphData.metadata.totalNodes);
    console.log('  - 关系数量:', graphData.metadata.totalRelationships);
    console.log('  - 标签数量:', graphData.metadata.totalTags);
    
    // 3. 获取或创建图谱
    console.log('\n3. 获取或创建图谱...');
    let graphId;
    
    try {
      // 尝试获取现有图谱
      const graphsResponse = await axios.get('http://localhost:8080/api/graph/list', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const existingGraph = graphsResponse.data.data.find(g => g.name === 'AI生成的知识图谱');
      if (existingGraph) {
        graphId = existingGraph.graph_id;
        console.log('✅ 找到现有图谱，ID:', graphId);
      } else {
        // 创建新图谱
        const createResponse = await axios.post('http://localhost:8080/api/graph/create', {
          name: 'AI生成的知识图谱',
          description: `由AI自动生成的知识图谱，包含${graphData.metadata.totalNodes}个节点和${graphData.metadata.totalRelationships}个关系`,
          user_id: 1
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        graphId = createResponse.data.data.graph_id;
        console.log('✅ 创建新图谱成功，ID:', graphId);
      }
    } catch (error) {
      console.error('❌ 获取/创建图谱失败:', error.message);
      throw error;
    }
    
    // 4. 创建节点
    console.log('\n4. 创建节点...');
    const createdNodes = [];
    
    for (let i = 0; i < graphData.nodes.length; i++) {
      const node = graphData.nodes[i];
      console.log(`创建节点 ${i + 1}/${graphData.nodes.length}: ${node.name}`);
      
      try {
        const nodeResponse = await axios.post('http://localhost:8080/api/graph/node/create', {
          graph_id: graphId,
          name: node.name,
          description: node.description
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const createdNode = nodeResponse.data.data;
        createdNodes.push({
          ...createdNode,
          original_name: node.name,
          tags: node.tags
        });
        
        console.log(`✅ 节点创建成功，ID: ${createdNode.node_id}`);
        
        // 添加标签
        if (node.tags && node.tags.length > 0) {
          console.log(`  添加标签: ${node.tags.map(t => t.name).join(', ')}`);
          
          for (const tag of node.tags) {
            try {
              // 先创建标签（如果不存在）
              await axios.post('http://localhost:8080/api/graph/tag/create', {
                name: tag.name,
                description: `AI生成的标签: ${tag.name}`
              }, {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              
              // 获取标签ID
              const tagsResponse = await axios.get('http://localhost:8080/api/graph/tags', {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              
              const existingTag = tagsResponse.data.data.find(t => t.name === tag.name);
              if (existingTag) {
                // 将标签添加到节点
                await axios.post('http://localhost:8080/api/graph/tag/addToNode', {
                  node_id: createdNode.node_id,
                  tag_id: existingTag.tag_id
                }, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                console.log(`    ✅ 标签 "${tag.name}" 添加成功`);
              }
            } catch (tagError) {
              console.log(`    ⚠️ 标签 "${tag.name}" 添加失败:`, tagError.message);
            }
          }
        }
        
      } catch (error) {
        console.error(`❌ 节点 "${node.name}" 创建失败:`, error.message);
      }
    }
    
    console.log(`✅ 节点创建完成，成功创建 ${createdNodes.length} 个节点`);
    
    // 5. 创建关系
    console.log('\n5. 创建关系...');
    let createdRelationships = 0;
    
    for (let i = 0; i < graphData.relationships.length; i++) {
      const rel = graphData.relationships[i];
      console.log(`创建关系 ${i + 1}/${graphData.relationships.length}: ${rel.source_name} - ${rel.relation} - ${rel.target_name}`);
      
      // 查找源节点和目标节点
      const sourceNode = createdNodes.find(n => n.original_name === rel.source_name);
      const targetNode = createdNodes.find(n => n.original_name === rel.target_name);
      
      if (!sourceNode || !targetNode) {
        console.log(`⚠️ 跳过关系：找不到节点 ${rel.source_name} 或 ${rel.target_name}`);
        continue;
      }
      
      try {
        await axios.post('http://localhost:8080/api/graph/relationship/create', {
          graph_id: graphId,
          parent_id: sourceNode.node_id,
          child_id: targetNode.node_id
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        createdRelationships++;
        console.log(`✅ 关系创建成功: ${sourceNode.name} -> ${targetNode.name}`);
        
      } catch (error) {
        console.error(`❌ 关系创建失败:`, error.message);
      }
    }
    
    console.log(`✅ 关系创建完成，成功创建 ${createdRelationships} 个关系`);
    
    // 6. 保存JSON数据到文件
    console.log('\n6. 保存JSON数据到文件...');
    const outputPath = path.join(__dirname, 'generated_graph_data.json');
    fs.writeFileSync(outputPath, JSON.stringify(graphData, null, 2), 'utf8');
    console.log(`✅ JSON数据已保存到: ${outputPath}`);
    
    // 7. 生成导入报告
    console.log('\n🎉 图谱导入完成！');
    console.log('=====================================');
    console.log('📊 导入报告:');
    console.log(`  - 图谱ID: ${graphId}`);
    console.log(`  - 节点数量: ${createdNodes.length}/${graphData.nodes.length}`);
    console.log(`  - 关系数量: ${createdRelationships}/${graphData.relationships.length}`);
    console.log(`  - 标签总数: ${graphData.metadata.totalTags}`);
    console.log(`  - 生成时间: ${graphData.metadata.generatedAt}`);
    console.log(`  - JSON文件: ${outputPath}`);
    
    // 8. 生成可视化数据
    console.log('\n8. 生成可视化数据...');
    const visualizationData = {
      nodes: createdNodes.map(node => ({
        id: node.node_id.toString(),
        label: node.name,
        description: node.description,
        tags: node.tags.map(t => t.name)
      })),
      edges: graphData.relationships
        .filter(rel => {
          const sourceNode = createdNodes.find(n => n.original_name === rel.source_name);
          const targetNode = createdNodes.find(n => n.original_name === rel.target_name);
          return sourceNode && targetNode;
        })
        .map(rel => {
          const sourceNode = createdNodes.find(n => n.original_name === rel.source_name);
          const targetNode = createdNodes.find(n => n.original_name === rel.target_name);
          return {
            source: sourceNode.node_id.toString(),
            target: targetNode.node_id.toString(),
            label: rel.relation
          };
        })
    };
    
    const vizPath = path.join(__dirname, 'visualization_data.json');
    fs.writeFileSync(vizPath, JSON.stringify(visualizationData, null, 2), 'utf8');
    console.log(`✅ 可视化数据已保存到: ${vizPath}`);
    
  } catch (error) {
    console.error('❌ 导入失败:', error.message);
    if (error.response) {
      console.error('API响应:', error.response.data);
    }
  }
}

// 运行导入
importGeneratedGraph();
