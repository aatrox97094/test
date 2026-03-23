#!/usr/bin/env node

/**
 * 清理脚本
 * 删除临时文件、测试文件和不需要的脚本
 */

const fs = require('fs');
const path = require('path');

// 需要删除的文件列表
const filesToDelete = [
  'test_*.js',           // 所有测试文件
  'debug_*.js',          // 调试文件
  'check_progress.js',   // 进度检查文件
  'monitor.js',          // 监控文件
  'batch_remove_python_tags.js',  // 临时批量移除文件
  'remove_python_tag_direct.js',  // 临时直接移除文件
  'test_frontend_remove_tag.js',  // 前端测试文件
  'test_single_node.js',          // 单节点测试文件
  'test_single_remove.js',        // 单移除测试文件
  'test_remove_tag_api.js',       // API测试文件
  'list_nodes_with_python_tags.js' // 列表文件
];

// 需要保留的重要文件
const importantFiles = [
  'add_tags_to_nodes.js',
  'generate_python_articles.js',
  'generate_core_articles.js',
  'generate_problems_from_graph_nodes.js',
  'generate_multiple_problems_per_node.js',
  'create_python_knowledge_graph.js',
  'generate_python_tutorials.js',
  'index.js',
  'cleanup.js',
  'README.md'
];

function deleteFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`✅ 已删除: ${filePath}`);
      return true;
    }
  } catch (error) {
    console.error(`❌ 删除失败 ${filePath}: ${error.message}`);
  }
  return false;
}

function cleanup() {
  console.log('🧹 开始清理脚本文件...');
  console.log('=====================================');
  
  let deletedCount = 0;
  let totalCount = 0;
  
  // 获取当前目录下的所有文件
  const files = fs.readdirSync(__dirname);
  
  files.forEach(file => {
    // 跳过目录和重要文件
    if (fs.statSync(path.join(__dirname, file)).isDirectory()) {
      return;
    }
    
    if (importantFiles.includes(file)) {
      console.log(`🔒 保留重要文件: ${file}`);
      return;
    }
    
    // 检查是否需要删除
    const shouldDelete = filesToDelete.some(pattern => {
      if (pattern.includes('*')) {
        const regex = new RegExp(pattern.replace('*', '.*'));
        return regex.test(file);
      }
      return pattern === file;
    });
    
    if (shouldDelete) {
      totalCount++;
      if (deleteFile(path.join(__dirname, file))) {
        deletedCount++;
      }
    }
  });
  
  console.log('\n=====================================');
  console.log(`📊 清理完成:`);
  console.log(`   总文件数: ${totalCount}`);
  console.log(`   成功删除: ${deletedCount}`);
  console.log(`   保留文件: ${importantFiles.length}`);
  
  console.log('\n📁 保留的重要文件:');
  importantFiles.forEach(file => {
    if (fs.existsSync(path.join(__dirname, file))) {
      console.log(`  ✅ ${file}`);
    }
  });
  
  console.log('\n🎉 清理完成！项目文件已整理完毕。');
}

// 运行清理
cleanup();
