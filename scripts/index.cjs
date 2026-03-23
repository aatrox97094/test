#!/usr/bin/env node

/**
 * 脚本索引文件
 * 提供快速访问和运行各种脚本的功能
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// 脚本分类和描述
const scripts = {
  '标签管理': {
    'add-tags': {
      file: 'add_tags_to_nodes.js',
      description: '为图谱节点添加AI生成的标签',
      usage: 'node add_tags_to_nodes.js'
    },
    'remove-python': {
      file: 'remove_python_tags_from_nodes.js',
      description: '移除所有节点的"Python"标签',
      usage: 'node remove_python_tags_from_nodes.js'
    },
    'list-python': {
      file: 'list_nodes_with_python_tags.js',
      description: '列出所有包含"Python"标签的节点',
      usage: 'node list_nodes_with_python_tags.js'
    },
    'cleanup-retag': {
      file: 'cleanup_and_retag_articles.cjs',
      description: '文章清理和标签重新分配',
      usage: 'node cleanup_and_retag_articles.cjs'
    }
  },
  '文章生成': {
    'generate-articles': {
      file: 'generate_python_articles.js',
      description: '生成Python教程文章',
      usage: 'node generate_python_articles.js'
    },
    'generate-core': {
      file: 'generate_core_articles.js',
      description: '生成核心概念文章',
      usage: 'node generate_core_articles.js'
    },
    'generate-tutorials': {
      file: 'generate_tutorial_articles.js',
      description: '批量生成教程文章（高效版本）',
      usage: 'node generate_tutorial_articles.js'
    }
  },
  '题目生成': {
    'generate-problems': {
      file: 'generate_problems_from_graph_nodes.js',
      description: '基于图谱节点生成编程题目',
      usage: 'node generate_problems_from_graph_nodes.js'
    },
    'generate-multiple': {
      file: 'generate_multiple_problems_per_node.js',
      description: '为每个节点生成1-2个题目',
      usage: 'node generate_multiple_problems_per_node.js'
    }
  },
  '测试调试': {
    'test-api': {
      file: 'test_api.js',
      description: 'API测试脚本',
      usage: 'node test_api.js'
    },
    'test-remove': {
      file: 'test_remove_tag_api.js',
      description: '标签移除API测试',
      usage: 'node test_remove_tag_api.js'
    }
  }
};

// 显示帮助信息
function showHelp() {
  console.log('\n🚀 项目脚本管理器');
  console.log('=====================================');
  console.log('\n📁 可用脚本分类：');
  
  Object.keys(scripts).forEach(category => {
    console.log(`\n📂 ${category}:`);
    Object.keys(scripts[category]).forEach(key => {
      const script = scripts[category][key];
      console.log(`  ${key.padEnd(20)} - ${script.description}`);
    });
  });
  
  console.log('\n💡 使用方法：');
  console.log('  node index.js <脚本键名>     # 运行指定脚本');
  console.log('  node index.js list          # 列出所有脚本');
  console.log('  node index.js help          # 显示帮助信息');
  console.log('\n📝 示例：');
  console.log('  node index.js add-tags      # 运行添加标签脚本');
  console.log('  node index.js generate-articles # 运行文章生成脚本');
}

// 列出所有脚本
function listScripts() {
  console.log('\n📋 所有可用脚本：');
  console.log('=====================================');
  
  Object.keys(scripts).forEach(category => {
    console.log(`\n📂 ${category}:`);
    Object.keys(scripts[category]).forEach(key => {
      const script = scripts[category][key];
      console.log(`  🔹 ${key}`);
      console.log(`     文件: ${script.file}`);
      console.log(`     描述: ${script.description}`);
      console.log(`     用法: ${script.usage}`);
      console.log('');
    });
  });
}

// 运行脚本
function runScript(scriptKey) {
  let found = false;
  
  Object.keys(scripts).forEach(category => {
    if (scripts[category][scriptKey]) {
      const script = scripts[category][scriptKey];
      const scriptPath = path.join(__dirname, script.file);
      
      if (fs.existsSync(scriptPath)) {
        console.log(`\n🚀 运行脚本: ${script.description}`);
        console.log(`📁 文件: ${script.file}`);
        console.log('=====================================\n');
        
        exec(`node "${scriptPath}"`, (error, stdout, stderr) => {
          if (error) {
            console.error(`❌ 执行错误: ${error}`);
            return;
          }
          if (stderr) {
            console.error(`⚠️ 警告: ${stderr}`);
          }
          if (stdout) {
            console.log(stdout);
          }
        });
        
        found = true;
      } else {
        console.error(`❌ 脚本文件不存在: ${script.file}`);
      }
    }
  });
  
  if (!found) {
    console.error(`❌ 未找到脚本: ${scriptKey}`);
    console.log('\n💡 使用 "node index.js list" 查看所有可用脚本');
  }
}

// 主函数
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === 'help') {
    showHelp();
  } else if (args[0] === 'list') {
    listScripts();
  } else {
    runScript(args[0]);
  }
}

// 运行主函数
main();
