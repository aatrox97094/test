# RAG 和 GraphRAG 功能实现总结

## 📋 目录
1. [RAG（检索增强生成）功能](#rag功能)
2. [GraphRAG（基于知识图谱的检索增强生成）功能](#graphrag功能)
3. [核心技术栈](#核心技术栈)
4. [实现架构](#实现架构)

---

## 🔍 RAG（检索增强生成）功能

### 1. 文章检索系统

#### 1.1 多维度检索功能
- **按标题检索** (`searchArticlesByTitle`)
  - 支持模糊匹配
  - 基于SQL LIKE查询
  - 返回匹配的文章列表

- **按内容检索** (`searchArticlesByContent`)
  - 搜索文章正文内容
  - 支持关键词匹配
  - 跨文章全文搜索

- **按作者检索** (`searchArticlesByAuthor`)
  - 根据作者用户名搜索
  - 支持部分匹配
  - 返回该作者的所有文章

- **按标签检索** (`searchArticlesByTag` / `searchArticlesByTagId`)
  - 基于标签名称或ID检索
  - 支持标签关联文章
  - 标签→文章的多对多关系检索

#### 1.2 智能内容推荐
- **RAG智能推荐模块**（Welcome页面）
  - 基于检索增强生成技术
  - 智能推荐相关文章和资源
  - 学习内容精准匹配

#### 1.3 检索API接口
```typescript
// 前端API定义
- searchArticles(keyword, searchType)        // 通用搜索
- searchArticlesByTitle(title)               // 标题搜索
- searchArticlesByContent(content)           // 内容搜索
- searchArticlesByAuthor(authorName)         // 作者搜索
- searchArticlesByTag(tagName)               // 标签搜索
- searchArticlesByTagId(tagId)              // 标签ID搜索
```

### 2. AI助手代码分析（RAG应用）

#### 2.1 功能概述
- **代码错误分析**：基于用户提交的代码和错误信息
- **改进建议生成**：提供具体的代码修改建议
- **代码审查**：从代码质量角度进行审查
- **优化建议**：提供性能优化建议

#### 2.2 实现细节
```typescript
// 流式输出支持
export async function* getAIAssistantAnalysisStream(
  params: AIAssistantRequest
): AsyncGenerator<string, void, unknown>

// 包含的分析维度：
- 错误分析（逻辑错误、语法错误、算法问题）
- 改进建议（具体修改位置和代码片段）
- 代码审查（结构、可读性、最佳实践）
- 优化建议（时间复杂度、空间复杂度）
```

#### 2.3 AI模型配置
- **模型**：DeepSeek Coder (`deepseek-coder`)
- **输出格式**：Markdown格式
- **流式响应**：支持实时流式输出
- **提示词工程**：专业的编程导师角色设定

---

## 🗺️ GraphRAG（基于知识图谱的检索增强生成）功能

### 1. 知识图谱构建

#### 1.1 图谱导入与生成
- **教材导入功能** (`generateKnowledgeGraph`)
  - 支持`.txt`, `.doc`, `.docx`文件格式
  - AI自动提取目录结构
  - 层次关系分析
  - 知识点实体提取
  - 实体关系抽取（包含、前驱、后继、并列）
  - 节点描述自动生成（200字）
  - 标签自动生成（3-5个）

#### 1.2 图谱生成流程
```
步骤1：上传文件
  ↓
步骤2：提取文本内容
  ↓
步骤3：AI生成知识图谱
  - 提取目录结构
  - 分析层次关系
  - 提取实体和关系
  - 生成节点描述
  - 生成标签
  ↓
步骤4：完成导入
```

#### 1.3 AI生成技术
- **使用的API**：DeepSeek Chat
- **处理方式**：
  - 目录提取：结构化的章节识别
  - 实体提取：核心概念识别
  - 关系抽取：实体间关系识别
  - 描述生成：200字详细描述
  - 标签生成：3-5个相关标签

### 2. 基于图谱的智能推荐

#### 2.1 节点相关内容检索

##### 2.1.1 相关文章推荐
- **检索方式**：基于节点标签关联
- **实现逻辑**：
  ```typescript
  // 1. 获取节点的所有标签
  // 2. 根据标签ID搜索文章
  // 3. 返回相关文章列表
  // 4. 支持分页
  ```
- **API**：`searchArticlesByTagId(tagId)`

##### 2.1.2 相关题目推荐
- **检索方式**：基于节点标签关联
- **实现逻辑**：
  ```typescript
  // 1. 获取节点的所有标签
  // 2. 根据标签搜索相关题目
  // 3. 显示题目状态（未尝试/尝试中/已通过）
  // 4. 支持分页
  ```
- **API**：`getProblemsByTag(tagId)`

#### 2.2 智能学习建议生成

##### 2.2.1 功能特点
- **基于图谱上下文**：利用节点描述和邻居节点信息
- **流式输出**：实时生成学习建议
- **结构化内容**：包含6个核心部分

##### 2.2.2 生成内容结构
```
## 学习路径规划
- 建议的学习顺序和步骤
- 每个阶段的学习重点
- 预计学习时间安排

## 核心知识点
- 必须掌握的核心概念
- 容易混淆的概念辨析
- 重要语法规则和最佳实践

## 学习难点与解决方案
- 常见的学习难点分析
- 针对性的解决策略
- 避免常见错误的方法

## 实践项目建议
- 适合的练习项目推荐
- 从简单到复杂的项目进阶
- 项目中的关键技能点

## 关联学习建议
- 与其他相关节点的学习顺序
- 前置知识要求
- 后续学习方向

## 学习资源推荐
- 推荐的学习材料
- 在线练习平台
- 社区和论坛资源
```

##### 2.2.3 实现技术
- **AI模型**：DeepSeek Chat
- **输入数据**：
  - 节点名称
  - 节点描述（前300字）
  - 邻居节点列表
- **输出格式**：Markdown格式
- **流式处理**：支持实时显示生成内容

#### 2.3 邻居节点推荐

##### 2.3.1 图谱关系分析
- **关系类型识别**：
  - 父子关系（parent-child）
  - 兄弟关系（通过共同父节点）
  - 依赖关系（前置/后继）

##### 2.3.2 邻居节点查找算法
```typescript
// 获取邻居节点的逻辑
1. 遍历所有关系（relationships）
2. 查找包含当前节点的关系
   - parent_id === currentNodeId → 子节点
   - child_id === currentNodeId → 父节点
3. 收集所有相关节点ID
4. 根据ID获取节点详情
5. 返回邻居节点列表
```

##### 2.3.3 可视化展示
- **相关节点按钮**：点击跳转到对应节点
- **关系可视化**：在知识图谱可视化中展示

### 3. 基于图谱的内容生成

#### 3.1 文章自动生成

##### 3.1.1 生成流程
- **触发方式**：基于图谱节点批量生成
- **生成内容**：针对核心知识点生成教程文章
- **文章结构**：
  - 标题
  - 引言
  - 基本概念
  - 基本语法和用法
  - 多个代码示例
  - 实际应用场景
  - 常见错误和注意事项
  - 进阶用法和技巧
  - 练习题和思考题
  - 总结和学习建议

##### 3.1.2 技术实现
- **脚本**：`generate_core_articles.js`
- **AI模型**：DeepSeek Chat
- **输出长度**：2500-3500字
- **格式**：Markdown

#### 3.2 题目自动生成

##### 3.2.1 生成流程
- **触发方式**：基于图谱节点生成编程题目
- **输入数据**：
  - 节点名称
  - 节点描述
  - 节点标签

##### 3.2.2 题目特点
- **难度分级**：简单到中等
- **类型**：算法题或编程实现题
- **语言**：Python
- **测试用例**：2个（1个样例 + 1个测试）
- **格式**：JSON结构

##### 3.2.3 技术实现
- **脚本**：`generate_problems_from_graph_nodes.js`
- **AI模型**：DeepSeek Chat
- **输出格式**：JSON（包含题目、描述、测试用例）

### 4. 图谱可视化与交互

#### 4.1 图谱可视化
- **组件**：`GraphVisualization.vue`
- **技术**：D3.js
- **功能**：
  - 节点可视化
  - 关系连线
  - 节点点击跳转
  - 图谱导航

#### 4.2 节点详情页面
- **页面**：`Node.vue`
- **功能模块**：
  1. **详细描述**：Markdown渲染
  2. **智能建议**：AI生成的学习建议
  3. **相关内容**：
     - 相关题目（基于标签）
     - 相关文章（基于标签）

---

## 🛠️ 核心技术栈

### 前端技术
- **框架**：Vue 3 + TypeScript
- **UI组件**：Ant Design Vue
- **可视化**：D3.js
- **Markdown渲染**：marked + highlight.js
- **HTTP请求**：Axios

### AI服务
- **模型提供商**：DeepSeek
- **使用的模型**：
  - `deepseek-chat`：通用对话和内容生成
  - `deepseek-coder`：代码分析
- **API格式**：OpenAI兼容格式
- **特性**：流式输出支持

### 后端技术
- **框架**：Spring Boot
- **数据库**：MySQL
- **ORM**：MyBatis
- **检索方式**：
  - SQL LIKE查询（模糊匹配）
  - 标签关联查询（多对多关系）

### 数据存储
- **知识图谱**：MySQL关系型数据库
  - 图谱表（knowledge_graph）
  - 节点表（knowledge_node）
  - 关系表（graph_relationship）
  - 标签表（tag）
  - 节点标签关联表（node_tag）

- **文章系统**：MySQL
  - 文章信息表（article_info）
  - 文章内容表（article_content）
  - 标签表（tag）
  - 文章标签关联表（article_tag）

- **题目系统**：MySQL
  - 题目表（problem）
  - 测试用例表（test_case）
  - 提交记录表（submission）

---

## 🏗️ 实现架构

### RAG架构流程

```
用户查询
  ↓
前端检索API调用
  ↓
后端服务处理
  ↓
数据库检索（SQL查询）
  ↓
返回检索结果
  ↓
（可选）AI增强处理
  ↓
返回给前端展示
```

### GraphRAG架构流程

```
知识图谱数据
  ↓
图谱节点选择
  ↓
获取节点上下文（描述、标签、邻居节点）
  ↓
构建AI提示词
  ↓
调用DeepSeek API
  ↓
流式接收生成内容
  ↓
Markdown渲染展示
  ↓
关联内容检索（文章、题目）
  ↓
综合展示给用户
```

### 数据关联关系

```
知识图谱节点
  ├── 标签（多对多）
  │   ├── 关联文章（通过标签）
  │   └── 关联题目（通过标签）
  ├── 图谱关系
  │   ├── 父节点
  │   └── 子节点
  └── AI生成内容
      ├── 节点描述
      ├── 学习建议
      └── 相关推荐
```

---

## 📊 功能统计

### RAG功能
- ✅ 文章检索（5种维度）
- ✅ AI代码分析助手（流式输出）
- ✅ 智能内容推荐

### GraphRAG功能
- ✅ 知识图谱构建（AI自动生成）
- ✅ 教材导入（自动提取图谱）
- ✅ 节点相关文章推荐
- ✅ 节点相关题目推荐
- ✅ 智能学习建议生成（流式输出）
- ✅ 邻居节点推荐
- ✅ 基于节点的文章生成
- ✅ 基于节点的题目生成
- ✅ 图谱可视化

### 集成功能
- ✅ 标签系统（统一标签管理）
- ✅ 用户个性化（基于用户ID的图谱）
- ✅ 掌握度跟踪（待学习/学习中/已掌握）

---

## 🔗 相关文件

### 前端文件
- `src/views/Node.vue` - 节点详情页面（包含智能建议）
- `src/views/Graph.vue` - 图谱管理页面（包含图谱生成）
- `src/views/ArticleList.vue` - 文章列表（包含检索）
- `src/views/ProblemList.vue` - 题目列表（包含检索）
- `src/views/SubmissionDetail.vue` - 提交详情（包含AI分析）
- `src/api/article.ts` - 文章API（包含检索接口）
- `src/api/graph.ts` - 图谱API
- `src/api/ai.ts` - AI助手API

### 后端文件
- `SpringBootDemo/src/main/java/com/upc/springbootdemo/service/ArticleService.java` - 文章服务
- `SpringBootDemo/src/main/java/com/upc/springbootdemo/controller/ArticleController.java` - 文章控制器
- `SpringBootDemo/src/main/resources/mapper/ArticleInfoMapper.xml` - 文章SQL映射

### 脚本文件
- `scripts/generate_core_articles.js` - 文章生成脚本
- `scripts/generate_problems_from_graph_nodes.js` - 题目生成脚本
- `scripts/test_smart_advice.cjs` - 智能建议测试脚本
- `scripts/generate_tutorial_articles.cjs` - 教程文章生成

### 文档文件
- `import_textbook_guide.md` - 教材导入指南
- `README_node_description_generator.md` - 节点描述生成器说明

---

## 📝 总结

本项目实现了完整的RAG和GraphRAG功能体系：

1. **RAG层面**：
   - 多维度文章检索系统
   - AI代码分析助手
   - 智能内容推荐

2. **GraphRAG层面**：
   - 知识图谱自动构建
   - 基于图谱的智能推荐（文章、题目）
   - AI生成学习建议
   - 邻居节点推荐
   - 基于图谱的内容生成（文章、题目）

3. **技术特色**：
   - 流式输出支持（实时显示AI生成内容）
   - 多模态检索（标签、内容、作者等）
   - 图谱关系挖掘（邻居节点、学习路径）
   - AI增强生成（DeepSeek模型集成）

该系统为学习者提供了个性化的知识图谱学习体验，通过AI技术增强了内容检索和推荐的智能化水平。


