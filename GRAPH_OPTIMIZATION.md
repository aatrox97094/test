# 图谱展示优化说明

## 🎯 优化目标
解决节点数量多时图谱显示拥挤的问题，提升用户体验。

## ✨ 主要优化内容

### 1. 动态布局参数调整
- **节点间距**：根据节点数量动态调整，节点多时增加间距
- **排斥力**：节点多时增强排斥力，避免重叠
- **碰撞检测**：动态调整碰撞半径，确保节点不重叠
- **层级间距**：节点多时增加层级间的垂直间距

### 2. 分层布局算法
- **垂直分层**：根据节点层级进行垂直分布
- **水平分布**：同一层级内的节点水平均匀分布
- **智能间距**：根据容器宽度和节点数量计算最佳间距

### 3. 缩放和平移功能
- **鼠标滚轮缩放**：支持0.1x到3x的缩放范围
- **拖拽平移**：可以拖拽整个图谱进行平移
- **重置视图**：一键恢复到初始视图状态

### 4. 节点大小和文字优化
- **动态半径**：根据节点数量调整节点大小
- **智能文字**：根据节点大小和名称长度调整字体大小
- **文字截断**：小节点自动截断过长的文字
- **层级颜色**：不同层级使用不同颜色区分

### 5. 搜索和过滤功能
- **实时搜索**：支持按节点名称搜索
- **层级过滤**：可以隐藏/显示特定层级的节点
- **节点计数**：显示每个层级的节点数量
- **过滤面板**：直观的复选框界面

## 🎨 界面改进

### 控制面板
- 搜索框：实时搜索节点
- 重置视图按钮：恢复初始状态
- 层级过滤按钮：切换过滤面板

### 层级过滤面板
- 显示所有可用层级
- 每个层级显示节点数量
- 支持多选/取消选择

## 🔧 技术实现

### 力导向布局优化
```javascript
// 根据节点数量动态调整参数
const nodeCount = renderNodes.length;
const baseDistance = nodeCount > 30 ? 200 : 150;
const baseCharge = nodeCount > 30 ? -2000 : -1500;
const baseCollide = nodeCount > 30 ? 100 : 80;
const levelSpacing = nodeCount > 30 ? 120 : 80;
```

### 分层布局
```javascript
// 垂直分层
simulation.force("y_positioning", d3.forceY((d: NodeData) => {
  return d.level! * levelSpacing; 
}).strength(0.3));

// 水平分布
simulation.force("x_distribution", d3.forceX((d: NodeData) => {
  const levelNodes = renderNodes.filter(n => n.level === d.level);
  const nodeIndex = levelNodes.findIndex(n => n.node_id === d.node_id);
  const totalNodes = levelNodes.length;
  const spacing = Math.min(300, containerWidth * 0.8 / totalNodes);
  return (nodeIndex - (totalNodes - 1) / 2) * spacing;
}).strength(0.2));
```

### 缩放功能
```javascript
const zoom = d3.zoom<SVGSVGElement, unknown>()
  .scaleExtent([0.1, 3])
  .on("zoom", (event) => {
    g.attr("transform", event.transform);
  });
```

## 📊 效果对比

### 优化前
- 节点密集，难以区分
- 文字重叠，难以阅读
- 无法缩放查看细节
- 无法过滤特定内容

### 优化后
- 节点间距合理，层次清晰
- 文字大小适中，易于阅读
- 支持缩放和平移操作
- 支持搜索和过滤功能
- 响应式布局，适应不同屏幕

## 🚀 使用说明

1. **搜索节点**：在搜索框中输入节点名称
2. **层级过滤**：点击"层级过滤"按钮，选择要显示的层级
3. **缩放操作**：使用鼠标滚轮进行缩放
4. **平移操作**：拖拽空白区域进行平移
5. **重置视图**：点击"重置视图"按钮恢复初始状态

## 🎯 适用场景

- 大型知识图谱（30+节点）
- 复杂层次结构
- 需要重点查看特定内容
- 教学和演示场景

这些优化显著改善了图谱的可读性和交互性，特别是在处理大量节点时能够提供更好的用户体验。

