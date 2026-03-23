# AI生成知识图谱导入指南

## 概述

本指南介绍如何将AI生成的知识图谱数据导入到可视化系统中。

## 功能特点

- ✅ 将AI生成的数据整理成标准JSON格式
- ✅ 自动创建图谱、节点、关系和标签
- ✅ 支持从浏览器本地存储提取数据
- ✅ 提供完整的导入流程脚本
- ✅ 生成可视化数据文件

## 文件结构

```
scripts/
├── complete_import_flow.cjs      # 完整导入流程脚本
├── simple_sample_data.cjs        # 简单示例数据生成
├── extract_browser_data.cjs      # 浏览器数据提取说明
├── import_generated_graph.cjs    # 基础导入脚本
├── generated_graph_data.json     # 生成的JSON数据文件
├── visualization_data.json       # 可视化数据文件
└── import_guide.md              # 本说明文档
```

## 使用方法

### 方法1: 使用完整导入流程（推荐）

```bash
# 运行完整导入流程
node complete_import_flow.cjs
```

这个脚本会：
1. 自动创建示例数据（如果不存在）
2. 登录系统
3. 创建或获取图谱
4. 创建标签
5. 创建节点
6. 创建关系
7. 生成可视化数据

### 方法2: 从浏览器提取数据

1. 在浏览器中完成知识图谱生成
2. 打开开发者工具 (F12)
3. 切换到 "Application" 标签页
4. 找到 "Local Storage" > "http://localhost:5173"
5. 复制 "generatedGraphData" 的值
6. 保存为 `generated_graph_data.json` 文件
7. 运行导入脚本

### 方法3: 使用自定义数据

1. 创建符合格式的JSON文件
2. 确保文件名为 `generated_graph_data.json`
3. 运行导入脚本

## JSON数据格式

```json
{
  "metadata": {
    "generatedAt": "2025-09-19T06:54:01.455Z",
    "totalNodes": 5,
    "totalRelationships": 4,
    "totalTags": 15,
    "sourceTextLength": 300
  },
  "nodes": [
    {
      "node_id": 1,
      "name": "第1章 Python基础语法",
      "description": "Python基础语法是编程入门的基础...",
      "tags": [
        { "tag_id": 1, "name": "Python基础" },
        { "tag_id": 2, "name": "变量" }
      ]
    }
  ],
  "relationships": [
    {
      "rel_id": 1,
      "source_name": "第1章 Python基础语法",
      "relation": "包含",
      "target_name": "1.1 变量和数据类型"
    }
  ]
}
```

## 导入结果

成功导入后会生成：

1. **图谱**: 在系统中创建名为 "AI生成的知识图谱" 的图谱
2. **节点**: 包含所有章节和子章节
3. **关系**: 章节间的包含关系
4. **标签**: 为每个节点添加相关标签
5. **可视化数据**: `visualization_data.json` 文件

## 查看结果

1. 访问 http://localhost:5173/graph
2. 选择 "AI生成的知识图谱"
3. 查看生成的节点和关系

## 故障排除

### 常见问题

1. **登录失败**
   - 确保后端服务运行在 http://localhost:8080
   - 检查用户名和密码是否正确

2. **标签创建失败**
   - 检查API路径是否正确
   - 确保有足够的权限

3. **节点创建失败**
   - 检查图谱ID是否正确
   - 确保节点名称不重复

4. **关系创建失败**
   - 确保源节点和目标节点都存在
   - 检查关系格式是否正确

### 调试方法

1. 查看控制台输出
2. 检查生成的JSON文件
3. 验证API响应
4. 查看可视化数据文件

## 扩展功能

### 自定义数据源

可以修改 `simple_sample_data.cjs` 来生成自定义的示例数据。

### 批量导入

可以修改脚本来支持批量导入多个图谱。

### 数据验证

可以添加数据验证功能来确保导入数据的完整性。

## 技术细节

- 使用 axios 进行HTTP请求
- 支持错误处理和重试
- 自动生成唯一ID
- 支持增量更新
- 生成详细的导入报告

## 注意事项

1. 确保后端服务正在运行
2. 确保有足够的数据库空间
3. 大型图谱可能需要较长时间导入
4. 建议在测试环境中先验证

## 更新日志

- v1.0.0: 初始版本，支持基本导入功能
- v1.1.0: 添加详细进度输出
- v1.2.0: 支持JSON数据格式
- v1.3.0: 添加可视化数据生成
