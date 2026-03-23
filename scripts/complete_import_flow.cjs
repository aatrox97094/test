const { createSimpleSampleData } = require('./simple_sample_data.cjs');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 完整的导入流程
async function completeImportFlow() {
  console.log('🚀 完整的AI生成图谱导入流程');
  console.log('=====================================');
  
  try {
    // 步骤1: 创建示例数据（如果不存在）
    console.log('步骤1: 准备数据...');
    const dataPath = path.join(__dirname, 'generated_graph_data.json');
    if (!fs.existsSync(dataPath)) {
      console.log('创建示例数据...');
      createSimpleSampleData();
    } else {
      console.log('✅ 找到现有数据文件');
    }
    
    // 步骤2: 登录
    console.log('\n步骤2: 登录系统...');
    const loginResponse = await axios.post('http://localhost:8080/user/login?userName=Admin&userPassword=123456');
    
    if (loginResponse.data.code !== 200) {
      throw new Error('登录失败');
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功');
    
    // 步骤3: 读取JSON数据
    console.log('\n步骤3: 读取JSON数据...');
    const jsonContent = fs.readFileSync(dataPath, 'utf8');
    const graphData = JSON.parse(jsonContent);
    
    console.log('📊 数据统计:');
    console.log(`  - 节点数量: ${graphData.metadata.totalNodes}`);
    console.log(`  - 关系数量: ${graphData.metadata.totalRelationships}`);
    console.log(`  - 标签数量: ${graphData.metadata.totalTags}`);
    console.log(`  - 生成时间: ${graphData.metadata.generatedAt}`);
    
    // 步骤4: 创建或获取图谱
    console.log('\n步骤4: 创建/获取图谱...');
    let graphId;
    
    try {
      const graphsResponse = await axios.get('http://localhost:8080/api/graph/list', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const existingGraph = graphsResponse.data.data.find(g => g.name === 'AI生成的知识图谱');
      if (existingGraph) {
        graphId = existingGraph.graph_id;
        console.log('✅ 找到现有图谱，ID:', graphId);
        
        // 清空现有图谱数据
        console.log('清空现有图谱数据...');
        try {
          await axios.delete(`http://localhost:8080/api/graph/delete?graphId=${graphId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          console.log('✅ 现有图谱已清空');
        } catch (error) {
          console.log('⚠️ 清空图谱失败，继续使用现有图谱');
        }
      }
    } catch (error) {
      console.log('⚠️ 获取图谱列表失败，将创建新图谱');
    }
    
    if (!graphId) {
      try {
        const createResponse = await axios.post('http://localhost:8080/api/graph/create', {
          name: 'AI生成的知识图谱',
          description: `由AI自动生成的知识图谱，包含${graphData.metadata.totalNodes}个节点和${graphData.metadata.totalRelationships}个关系`,
          user_id: 1
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        graphId = createResponse.data.data.graph_id;
        console.log('✅ 创建新图谱成功，ID:', graphId);
      } catch (error) {
        console.error('❌ 创建图谱失败:', error.message);
        throw error;
      }
    }
    
    // 步骤5: 创建标签
    console.log('\n步骤5: 创建标签...');
    const allTags = new Set();
    graphData.nodes.forEach(node => {
      node.tags.forEach(tag => allTags.add(tag.name));
    });
    
    const tagMap = new Map();
    for (const tagName of allTags) {
      try {
        await axios.post('http://localhost:8080/api/graph/tag/create', {
          name: tagName,
          description: `AI生成的标签: ${tagName}`
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // 获取标签ID
        const tagsResponse = await axios.get('http://localhost:8080/api/graph/tags', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const tag = tagsResponse.data.data.find(t => t.name === tagName);
        if (tag) {
          tagMap.set(tagName, tag.tag_id);
          console.log(`✅ 标签 "${tagName}" 创建成功，ID: ${tag.tag_id}`);
        }
      } catch (error) {
        console.log(`⚠️ 标签 "${tagName}" 创建失败:`, error.message);
      }
    }
    
    // 步骤6: 创建节点
    console.log('\n步骤6: 创建节点...');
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
        
        // 添加标签到节点
        for (const tag of node.tags) {
          const tagId = tagMap.get(tag.name);
          if (tagId) {
            try {
              await axios.post('http://localhost:8080/api/graph/tag/addToNode', {
                node_id: createdNode.node_id,
                tag_id: tagId
              }, {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              console.log(`  ✅ 标签 "${tag.name}" 添加到节点`);
            } catch (error) {
              console.log(`  ⚠️ 标签 "${tag.name}" 添加失败:`, error.message);
            }
          }
        }
        
      } catch (error) {
        console.error(`❌ 节点 "${node.name}" 创建失败:`, error.message);
      }
    }
    
    console.log(`✅ 节点创建完成，成功创建 ${createdNodes.length} 个节点`);
    
    // 步骤7: 创建关系
    console.log('\n步骤7: 创建关系...');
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
    
    // 步骤8: 生成可视化数据
    console.log('\n步骤8: 生成可视化数据...');
    const visualizationData = {
      metadata: {
        graphId: graphId,
        totalNodes: createdNodes.length,
        totalRelationships: createdRelationships,
        generatedAt: new Date().toISOString()
      },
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
    
    // 步骤9: 生成导入报告
    console.log('\n🎉 图谱导入完成！');
    console.log('=====================================');
    console.log('📊 导入报告:');
    console.log(`  - 图谱ID: ${graphId}`);
    console.log(`  - 图谱名称: AI生成的知识图谱`);
    console.log(`  - 节点数量: ${createdNodes.length}/${graphData.nodes.length}`);
    console.log(`  - 关系数量: ${createdRelationships}/${graphData.relationships.length}`);
    console.log(`  - 标签数量: ${tagMap.size}`);
    console.log(`  - 生成时间: ${graphData.metadata.generatedAt}`);
    console.log(`  - 导入时间: ${new Date().toISOString()}`);
    console.log('');
    console.log('📁 生成的文件:');
    console.log(`  - 原始数据: ${dataPath}`);
    console.log(`  - 可视化数据: ${vizPath}`);
    console.log('');
    console.log('🌐 查看图谱:');
    console.log(`  - 访问: http://localhost:5173/graph`);
    console.log(`  - 选择图谱: AI生成的知识图谱`);
    
  } catch (error) {
    console.error('❌ 导入失败:', error.message);
    if (error.response) {
      console.error('API响应:', error.response.data);
    }
  }
}

// 运行完整导入流程
completeImportFlow();
