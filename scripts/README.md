 去# 项目脚本集合

这个文件夹包含了项目中使用的各种自动化脚本，用于知识图谱管理、内容生成和数据处理。

## 📁 脚本分类

### 🏷️ 标签管理脚本
- **`add_tags_to_nodes.js`** - 为图谱节点添加AI生成的标签
- **`remove_python_tags_from_nodes.js`** - 移除所有节点的"Python"标签
- **`remove_python_tag_direct.js`** - 直接移除Python标签（多种方法尝试）
- **`list_nodes_with_python_tags.js`** - 列出所有包含"Python"标签的节点
- **`cleanup_and_retag_articles.cjs`** - 文章清理和标签重新分配

### 📝 文章生成脚本
- **`generate_python_articles.js`** - 生成Python教程文章
- **`generate_core_articles.js`** - 生成核心概念文章
- **`generate_python_tutorials.js`** - 生成Python教程内容
- **`generate_tutorial_articles.js`** - 批量生成教程文章（高效版本）

### 🎯 题目生成脚本
- **`generate_problems_from_graph_nodes.js`** - 基于图谱节点生成编程题目
- **`generate_multiple_problems_per_node.js`** - 为每个节点生成1-2个题目
- **`generate_problems_from_tags.js`** - 基于标签生成题目
- **`generate_problems_template.js`** - 题目生成模板

### 🗺️ 知识图谱脚本
- **`create_python_knowledge_graph.js`** - 创建Python知识图谱

### 🧪 测试和调试脚本
- **`test_api.js`** - API测试脚本
- **`test_problem_generation.js`** - 题目生成测试
- **`test_remove_tag_api.js`** - 标签移除API测试
- **`test_frontend_remove_tag.js`** - 前端标签移除测试
- **`test_single_node.js`** - 单节点测试
- **`test_single_remove.js`** - 单标签移除测试
- **`debug_node_tags.js`** - 节点标签调试

### 📊 监控和进度脚本
- **`check_progress.js`** - 检查处理进度
- **`monitor.js`** - 监控脚本执行

## 🚀 使用方法

### 1. 环境准备
确保已安装必要的依赖：
```bash
npm install axios
```

### 2. 配置修改
在运行脚本前，请检查并修改以下配置：
- `BASE_URL`: API基础URL（默认：http://localhost:8080）
- `ADMIN_USERNAME`: 管理员用户名（默认：Admin）
- `ADMIN_PASSWORD`: 管理员密码（默认：123456）
- `DEEPSEEK_API_KEY`: DeepSeek API密钥

### 3. 运行脚本
```bash
# 进入scripts目录
cd scripts

# 运行特定脚本
node script_name.js
```

## 📋 脚本功能说明

### 标签管理
- **添加标签**: 使用AI为节点生成合适的标签
- **移除标签**: 批量移除特定标签（如"Python"、"编程基础"）
- **标签统计**: 查看节点标签分布情况

### 内容生成
- **文章生成**: 基于知识图谱节点生成教程文章
- **题目生成**: 为每个知识点生成相应的编程题目
- **内容优化**: 自动优化和格式化生成的内容

### 数据处理
- **批量操作**: 支持批量处理大量数据
- **并行处理**: 使用并行处理提高效率
- **错误处理**: 完善的错误处理和重试机制

## ⚠️ 注意事项

1. **API限制**: 注意API调用频率限制，避免过于频繁的请求
2. **数据备份**: 在运行修改数据的脚本前，建议备份重要数据
3. **权限检查**: 确保使用管理员账户运行需要权限的脚本
4. **网络连接**: 确保网络连接稳定，避免脚本执行中断

## 🔧 自定义配置

### 修改API端点
```javascript
const BASE_URL = 'http://your-api-server:port';
```

### 修改认证信息
```javascript
const ADMIN_USERNAME = 'your_username';
const ADMIN_PASSWORD = 'your_password';
```

### 修改DeepSeek API
```javascript
const DEEPSEEK_API_KEY = 'your_deepseek_api_key';
```

## 📞 支持

如果遇到问题，请检查：
1. 网络连接是否正常
2. API服务是否运行
3. 认证信息是否正确
4. 脚本参数是否合理

## 导入教材功能

### 功能概述
新增的导入教材功能允许用户上传Word文档或文本文件，系统会自动使用AI技术提取文本内容并生成知识图谱。

### 相关文件
- `test_import_textbook.cjs` - 测试导入教材功能
- `import_textbook_guide.md` - 详细使用指南

### 功能特点
- 支持多种文件格式（.txt, .doc, .docx）
- AI智能分析文本结构
- 自动提取知识点和关系
- 生成节点描述和标签
- 分步式处理界面

### 使用方法
1. 在知识图谱页面点击"导入教材"按钮
2. 上传文件并等待AI处理
3. 查看生成的知识图谱结果

详细说明请参考 `import_textbook_guide.md` 文件。

## AI生成图谱导入功能

### 功能概述
将AI生成的知识图谱数据自动导入到可视化系统中，支持JSON格式数据转换和批量导入。

### 核心脚本
- `complete_import_flow.cjs` - 完整的AI生成图谱导入流程
- `simple_sample_data.cjs` - 简单示例数据生成
- `extract_browser_data.cjs` - 浏览器数据提取说明
- `import_generated_graph.cjs` - 基础导入脚本

### 数据文件
- `generated_graph_data.json` - AI生成的JSON数据文件
- `visualization_data.json` - 可视化数据文件

### 功能特点
- ✅ 将AI生成的数据整理成标准JSON格式
- ✅ 自动创建图谱、节点、关系和标签
- ✅ 支持从浏览器本地存储提取数据
- ✅ 提供完整的导入流程脚本
- ✅ 生成可视化数据文件

### 使用方法
```bash
# 运行完整导入流程
node complete_import_flow.cjs
```

### 文档
- `import_guide.md` - AI生成图谱导入详细指南

---

*最后更新：2025年1月19日*
的