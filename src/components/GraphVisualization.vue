<template>
  <div class="graph-visualization-container">
    <svg id="knowledge-map-d3"></svg>

    <div class="graph-controls">
      <button @click="toggleShowAll" class="control-button">
        {{ showAllNodes ? '切换为聚焦模式' : '显示全部节点' }}
      </button>
      <button 
        v-if="!showAllNodes && canGoBack" 
        @click="goBackToPreviousFocus" 
        class="control-button back-button"
      >
        返回上一步
      </button>
      <button @click="resetToInitialState" class="control-button reset-button">
        重置到初始状态
      </button>
      <div v-if="!showAllNodes && centerNodeName" class="focus-info">
        当前聚焦: {{ centerNodeName }}
      </div>
    </div>

    
    <div v-if="!hasNodes" class="graph-empty-state">
      该图谱暂无节点可展示
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue';
import * as d3 from 'd3';
import { useRouter } from 'vue-router';

// =================================================================
// 1. 类型定义与 Props
// =================================================================

interface NodeData extends d3.SimulationNodeDatum {
  node_id: string;
  name: string;
  description?: string | null;
  tags?: { tag_id: number; name: string }[];
  isIsolated?: boolean;
  level?: number;
  color?: string; // 用于全部模式下的分区着色
  targetX?: number; // 布局目标X坐标
  targetY?: number; // 布局目标Y坐标
}

interface Relationship {
  rel_id: number;
  parent_id: string;
  child_id: string;
}

interface GraphProps {
  graphNodes: NodeData[];
  graphRelationships: Relationship[];
  selectedGraphId: number | null;
}

const props = defineProps<GraphProps>();
const router = useRouter();

// =================================================================
// 2. 响应式状态管理
// =================================================================

// 原始和过滤后的图谱数据
const allGraphData = ref<{ nodes: NodeData[], links: d3.SimulationLinkDatum<NodeData>[] } | null>(null);
const filteredGraphData = ref<{ nodes: NodeData[], links: d3.SimulationLinkDatum<NodeData>[] } | null>(null);

// 交互模式状态
const showAllNodes = ref(false); // false: 聚焦模式, true: 全部模式
const centerNodeId = ref<string | null>(null);
const selectedNodeId = ref<string | null>(null);

// D3 相关实例
let simulation: d3.Simulation<NodeData, d3.SimulationLinkDatum<NodeData>>;
let svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, any>;
let g: d3.Selection<SVGGElement, unknown, HTMLElement, any>;
let zoom: d3.ZoomBehavior<SVGSVGElement, unknown>;

// 交互状态跟踪
let isDragging = false;
let clickTimer: number | null = null;
let renderTimeout: number | null = null;

// 聚焦历史记录
let focusHistory: string[] = []; // 存储聚焦历史
let currentFocusIndex = -1; // 当前聚焦索引

const hasNodes = computed(() => allGraphData.value && allGraphData.value.nodes.some(node => !node.isIsolated));
const centerNodeName = computed(() => {
  if (!centerNodeId.value || !allGraphData.value) return '';
  return allGraphData.value.nodes.find(n => n.node_id === centerNodeId.value)?.name || '';
});

// 是否可以返回上一步聚焦
const canGoBack = computed(() => currentFocusIndex > 0);

// 层级颜色方案 - 优化后的颜色，确保更好的视觉区分度和层次感
const levelColors = [
  "#1f77b4", // 第0层（根节点）- 深蓝色，表示核心概念
  "#ff7f0e", // 第1层 - 橙色，表示主要分支
  "#2ca02c", // 第2层 - 绿色，表示重要子概念
  "#d62728", // 第3层 - 红色，表示具体概念
  "#9467bd", // 第4层 - 紫色，表示详细概念
  "#8c564b", // 第5层 - 棕色，表示细分概念
  "#e377c2", // 第6层 - 粉色，表示具体实例
  "#7f7f7f", // 第7层 - 灰色，表示边缘概念
  "#bcbd22", // 第8层 - 橄榄色，表示相关概念
  "#17becf", // 第9层 - 青色，表示扩展概念
  "#ff9896", // 第10层 - 浅红色
  "#98df8a", // 第11层 - 浅绿色
  "#ffbb78", // 第12层 - 浅橙色
  "#c5b0d5", // 第13层 - 浅紫色
  "#c49c94", // 第14层 - 浅棕色
];


// =================================================================
// 3. 数据处理 (核心逻辑)
// =================================================================

/**
 * 构建图谱数据结构，计算层级和颜色分区
 */
function buildTreeGraphData(nodes: NodeData[], relationships: Relationship[]): { nodes: NodeData[], links: d3.SimulationLinkDatum<NodeData>[] } | null {
  if (!nodes || nodes.length === 0) return null;

  const nodeMap = new Map<string, NodeData>();
  nodes.forEach(node => nodeMap.set(node.node_id, { ...node, isIsolated: true, level: -1 }));

  const parentChildMap = new Map<string, string[]>();
  const childOfMap = new Map<string, string>();
  relationships.forEach(rel => {
    if (!parentChildMap.has(rel.parent_id)) parentChildMap.set(rel.parent_id, []);
    parentChildMap.get(rel.parent_id)!.push(rel.child_id);
    childOfMap.set(rel.child_id, rel.parent_id);
    const parentNode = nodeMap.get(rel.parent_id); if (parentNode) parentNode.isIsolated = false;
    const childNode = nodeMap.get(rel.child_id); if (childNode) childNode.isIsolated = false;
  });

  const rootNode = Array.from(nodeMap.values()).find(n => !childOfMap.has(n.node_id) && !n.isIsolated);
  if (!rootNode) return { nodes: Array.from(nodeMap.values()), links: [] };

  // BFS 计算层级
  const queue: NodeData[] = [rootNode];
  const visited = new Set<string>([rootNode.node_id]);
  rootNode.level = 0;
  while (queue.length > 0) {
    const currentNode = queue.shift()!;
    const childrenIds = parentChildMap.get(currentNode.node_id) || [];
    childrenIds.forEach(childId => {
      const childNode = nodeMap.get(childId);
      if (childNode && !visited.has(childNode.node_id)) {
        visited.add(childNode.node_id);
        childNode.level = (currentNode.level || 0) + 1;
        queue.push(childNode);
      }
    });
  }

  // 为所有节点分配基于层级的颜色
  Array.from(nodeMap.values()).forEach(node => {
    const level = node.level || 0;
    if (level < levelColors.length) {
      node.color = levelColors[level];
    } else {
      // 如果层级超过预定义颜色数量，使用循环颜色
      node.color = levelColors[level % levelColors.length];
    }
  });

  const links = relationships
    .map(rel => ({ source: nodeMap.get(rel.parent_id)!, target: nodeMap.get(rel.child_id)! }))
    .filter(link => link.source && link.target);

  return { nodes: Array.from(nodeMap.values()), links };
}

/**
 * 根据当前模式（全部/聚焦）过滤需要显示的数据
 */
function updateFilteredData() {
  if (!allGraphData.value) {
    filteredGraphData.value = null;
    return;
  }

  if (showAllNodes.value) {
    filteredGraphData.value = allGraphData.value;
    return;
  }

  // 聚焦模式
  if (centerNodeId.value === null) {
    // 默认聚焦于根节点
    const rootNode = allGraphData.value.nodes.find(n => n.level === 0);
    if (rootNode) centerNodeId.value = rootNode.node_id;
    else { // 如果没有根，显示所有
      filteredGraphData.value = allGraphData.value;
      return;
    }
  }

  const visibleIds = new Set<string>();
  visibleIds.add(centerNodeId.value!);

  // 找到所有与中心节点直接相连的节点（一跳邻居）
  allGraphData.value.links.forEach(link => {
    const sourceId = (link.source as NodeData).node_id;
    const targetId = (link.target as NodeData).node_id;
    if (sourceId === centerNodeId.value) {
      visibleIds.add(targetId); // 子节点
    }
    if (targetId === centerNodeId.value) {
      visibleIds.add(sourceId); // 父节点
    }
  });

  // 过滤节点：只显示中心节点和它的一跳邻居
  const filteredNodes = allGraphData.value.nodes.filter(n => visibleIds.has(n.node_id));
  
  // 过滤连接：只显示在可见节点之间的连接
  const filteredLinks = allGraphData.value.links.filter(
    l => visibleIds.has((l.source as NodeData).node_id) && visibleIds.has((l.target as NodeData).node_id)
  );
  
  filteredGraphData.value = { nodes: filteredNodes, links: filteredLinks };
}


// =================================================================
// 4. D3 渲染引擎 (核心逻辑)
// =================================================================

// 动画状态管理已移除

// 线条淡入动画已移除

function renderGraph(data: { nodes: NodeData[], links: d3.SimulationLinkDatum<NodeData>[] }) {
  if (!data) return;
  
  // 清理旧的图形元素
  if (g) {
    g.selectAll(".node").remove();
    g.selectAll(".link").remove();
  }
  
  const renderNodes = data.nodes.filter(d => !d.isIsolated);
  const renderLinks = data.links;
  
  // 动画状态管理已移除

  // --- 布局计算 ---
  if (showAllNodes.value) {
    // 全部模式：反射状径向布局
    const radius = Math.min(+svg.attr('width'), +svg.attr('height')) * 0.35;
    const tree = d3.tree<NodeData>().size([2 * Math.PI, radius]);
    const root = d3.stratify<NodeData>()
      .id(d => d.node_id.toString())
      .parentId(d => {
        const link = renderLinks.find(l => (l.target as NodeData).node_id === d.node_id);
        return link ? (link.source as NodeData).node_id.toString() : null;
      })(renderNodes);
    const treeData = tree(root);
    const nodesWithCoords = treeData.descendants();
    nodesWithCoords.forEach((node: any) => {
      const originalNode = renderNodes.find(n => n.node_id.toString() === node.id);
      if (originalNode) {
        // 反射状布局：从中心向外辐射
        const angle = node.x - Math.PI / 2;
        const distance = node.y;
        originalNode.targetX = distance * Math.cos(angle);
        originalNode.targetY = distance * Math.sin(angle);
      }
    });
  } else {
    // 聚焦模式：中心节点在原点，其他节点围绕分布
    renderNodes.forEach(node => {
        if (node.node_id === centerNodeId.value) {
          node.targetX = 0; // 中心节点在原点
          node.targetY = 0;
        } else {
          // 其他节点随机分布在中心节点周围
          node.targetX = undefined;
          node.targetY = undefined;
        }
    });
  }

  // --- 优化的动画序列：移动 → 消失/出现 → 连线 ---
  
  // 1. 处理现有节点（直接设置位置，无动画）
  const existingNodes = g.selectAll(".node").data(renderNodes, (d: any) => (d as NodeData).node_id);
  const existingNodeData = existingNodes.data();
  
  // 直接设置现有节点位置，无动画
  existingNodes
    .attr("transform", d => `translate(${d.x!},${d.y!}) scale(1)`)
    .style("opacity", 1);

  // 2. 处理节点退出（直接移除，无动画）
  existingNodes.exit().remove();

  // 3. 处理节点进入（直接显示，无动画）
  const newNodes = existingNodes.enter().append("g")
    .attr("class", "node")
    .attr("transform", d => `translate(${d.x!},${d.y!}) scale(1)`)
    .style("opacity", 1)
    .call(d3.drag<SVGGElement, NodeData>()
      .on("start", dragStarted)
      .on("drag", dragged)
      .on("end", dragEnded)
    );

  // 添加新节点的圆圈，立即设置正确的颜色
  newNodes.append("circle")
    .attr("r", d => {
      if (d.node_id === centerNodeId.value) return 30; // 聚焦中心节点
      if (d.node_id === selectedNodeId.value) return 28; // 选中节点
      // 基于层级的大小：层级越高，节点越小
      const baseSize = 25;
      const levelSize = Math.max(15, baseSize - (d.level || 0) * 2);
      return levelSize;
    })
    .attr("stroke-width", 3)
    .attr("fill", d => {
        if (d.node_id === selectedNodeId.value) return "#ff4d4f"; // 选中节点
        if (!showAllNodes.value && d.node_id === centerNodeId.value) return "#52c41a"; // 聚焦中心
        return d.color!; // 使用基于层级的颜色
    })
    .attr("stroke", d => d.node_id === selectedNodeId.value ? "#ff7875" : "white")
    .style("filter", "drop-shadow(0 2px 4px rgba(0,0,0,0.2))")
    .style("transition", "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)");

  // 添加新节点的文字
  newNodes.append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "0.35em")
    .attr("fill", "white")
    .style("opacity", 1)
    .text(d => d.name.length > 5 ? d.name.slice(0, 5) + '...' : d.name);

  // 4. 处理线条（最后绘制）
  const link = g.selectAll(".link").data(renderLinks, (d: any) => (d as any).rel_id || Math.random());
  
  // 线条退出（直接移除，无动画）
  link.exit().remove();
  
  // 线条进入（直接显示，无动画）
  const linkEnter = link.enter().append("line")
    .attr("class", "link")
    .attr("stroke-opacity", 0.7)
    .attr("stroke-width", 2)
    .style("filter", "drop-shadow(0 1px 2px rgba(0,0,0,0.1))");
  
  const linkMerged = linkEnter.merge(link as any);
  
  // 线条直接显示，并添加颜色过渡动画
  linkMerged
    .transition()
    .duration(400)
    .ease(d3.easeCubicInOut)
    .attr("stroke-width", 2)
    .attr("stroke-opacity", 0.7)
    .attr("stroke", d => {
      const source = d.source as NodeData;
      const target = d.target as NodeData;
      // 使用源节点的颜色，但降低透明度
      return source.color || "#d9d9d9";
    });

  // 5. 确保所有节点都有正确的颜色（包括现有节点）
  const allNodes = existingNodes.merge(newNodes as any);
  
  // 立即设置现有节点的颜色，避免黑色球，并添加过渡动画
  existingNodes.select("circle")
    .transition()
    .duration(400)
    .ease(d3.easeCubicInOut)
    .attr("fill", d => {
        if (d.node_id === selectedNodeId.value) return "#ff4d4f"; // 选中节点
        if (!showAllNodes.value && d.node_id === centerNodeId.value) return "#52c41a"; // 聚焦中心
        return d.color!; // 使用基于层级的颜色
    })
    .attr("stroke", d => d.node_id === selectedNodeId.value ? "#ff7875" : "white");
  
  // 新节点的颜色已经在创建时设置，这里只需要确保文字颜色
  newNodes.select("text")
    .attr("fill", "white");

  // --- 优化的力导向模拟 ---
  simulation.nodes(renderNodes);
  simulation.force("link", d3.forceLink(renderLinks).id((d: any) => d.node_id).distance(120).strength(0.5));
  
  if (showAllNodes.value) {
    // 全部模式：反射状径向布局力
    simulation.force("x", d3.forceX<NodeData>(d => d.targetX || 0).strength(d => d.targetX !== undefined ? 0.8 : 0));
    simulation.force("y", d3.forceY<NodeData>(d => d.targetY || 0).strength(d => d.targetY !== undefined ? 0.8 : 0));
    // 添加径向力，增强反射状效果
    simulation.force("radial", d3.forceRadial(d => {
      const level = (d as NodeData).level || 0;
      return level * 80; // 根据层级设置径向距离
    }, 0, 0).strength(0.2));
  } else {
    // 聚焦模式：中心节点固定在中心，其他节点围绕分布
    simulation.force("x", d3.forceX<NodeData>(d => d.targetX || 0).strength(d => d.targetX !== undefined ? 1.0 : 0.1));
    simulation.force("y", d3.forceY<NodeData>(d => d.targetY || 0).strength(d => d.targetY !== undefined ? 1.0 : 0.1));
    simulation.force("center", d3.forceCenter(0, 0).strength(0.1));
  }
  
  // 减少模拟频率以提高性能
  simulation.alphaDecay(0.05);
  simulation.velocityDecay(0.3);

  // 先运行几次模拟来获得初始位置
  simulation.tick(50);

  // 新节点直接显示，无动画
  // 新节点已经在创建时设置了正确的位置和透明度

  // 计算线条与节点边缘的交点
  function getEdgePoint(node: NodeData, otherNode: NodeData): { x: number, y: number } {
    const dx = otherNode.x! - node.x!;
    const dy = otherNode.y! - node.y!;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return { x: node.x!, y: node.y! };
    
    // 获取节点半径（无脉动效果）
    let radius;
    if (node.node_id === centerNodeId.value) {
      radius = 30; // 聚焦中心节点
    } else if (node.node_id === selectedNodeId.value) {
      radius = 28; // 选中节点
    } else {
      // 基于层级的大小：层级越高，节点越小
      const baseSize = 25;
      radius = Math.max(15, baseSize - (node.level || 0) * 2);
    }
    
    // 计算单位向量
    const unitX = dx / distance;
    const unitY = dy / distance;
    
    // 返回边缘点坐标
    return {
      x: node.x! + unitX * radius,
      y: node.y! + unitY * radius
    };
  }

  // 优化tick函数，减少计算频率
  let tickCount = 0;
  simulation.on("tick", () => {
    tickCount++;
    
    // 每3帧更新一次位置，提高性能
    if (tickCount % 3 === 0) {
      // 线条位置更新 - 连接到节点边缘
      linkMerged
        .attr("x1", d => {
          const source = d.source as NodeData;
          const target = d.target as NodeData;
          const edgePoint = getEdgePoint(source, target);
          return edgePoint.x;
        })
        .attr("y1", d => {
          const source = d.source as NodeData;
          const target = d.target as NodeData;
          const edgePoint = getEdgePoint(source, target);
          return edgePoint.y;
        })
        .attr("x2", d => {
          const source = d.source as NodeData;
          const target = d.target as NodeData;
          const edgePoint = getEdgePoint(target, source);
          return edgePoint.x;
        })
        .attr("y2", d => {
          const source = d.source as NodeData;
          const target = d.target as NodeData;
          const edgePoint = getEdgePoint(target, source);
          return edgePoint.y;
        });
      
      // 节点位置更新
      allNodes.attr("transform", d => `translate(${d.x!},${d.y!})`);
    }
    
    // 脉动效果已移除
  });

  simulation.alpha(1).restart();
}

/**
 * 初始化 D3 画布和模拟器
 */
function initializeD3() {
    const svgElement = document.getElementById('knowledge-map-d3');
    if (!svgElement) return;
    const width = svgElement.clientWidth;
    const height = svgElement.clientHeight;

    svg = d3.select<SVGSVGElement, unknown>("#knowledge-map-d3").attr("width", width).attr("height", height);
    svg.selectAll("*").remove(); // 清理
    g = svg.append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`); // 将图形组居中

    zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 5])
      .on("zoom", (event) => g.attr("transform", event.transform));
    svg.call(zoom).on("dblclick.zoom", null);
    
    simulation = d3.forceSimulation<NodeData>()
        .force("charge", d3.forceManyBody().strength(-400))
        .force("collide", d3.forceCollide(40));

    // 初始化时设置合适的缩放和平移
    const initialTransform = d3.zoomIdentity
      .translate(width / 2, height / 2)
      .scale(1);
    svg.call(zoom.transform as any, initialTransform);
}

// =================================================================
// 5. 事件处理与交互
// =================================================================

/**
 * 添加节点到聚焦历史
 */
function addToFocusHistory(nodeId: string) {
  // 如果当前聚焦索引不是最后一个，则删除后面的历史
  if (currentFocusIndex < focusHistory.length - 1) {
    focusHistory = focusHistory.slice(0, currentFocusIndex + 1);
  }
  
  // 添加新的聚焦节点
  focusHistory.push(nodeId);
  currentFocusIndex = focusHistory.length - 1;
  
  // 限制历史记录长度
  if (focusHistory.length > 10) {
    focusHistory = focusHistory.slice(-10);
    currentFocusIndex = focusHistory.length - 1;
  }
}

/**
 * 返回上一步聚焦
 */
function goBackToPreviousFocus() {
  if (canGoBack.value) {
    currentFocusIndex--;
    const previousNodeId = focusHistory[currentFocusIndex];
    centerNodeId.value = previousNodeId;
    selectedNodeId.value = previousNodeId;
    
    // 找到节点并居中
    const node = allGraphData.value?.nodes.find(n => n.node_id === previousNodeId);
    if (node) {
      centerOnNode(node);
    }
  }
}

/**
 * 重置到初始状态
 */
function resetToInitialState() {
  // 清空聚焦历史
  focusHistory = [];
  currentFocusIndex = -1;
  
  // 重置到根节点
  const root = allGraphData.value?.nodes.find(n => n.level === 0);
  if (root) {
    centerNodeId.value = root.node_id;
    selectedNodeId.value = root.node_id;
    addToFocusHistory(root.node_id);
  }
  
  // 重置视图
  resetViewOnly();
}

function dragStarted(event: d3.D3DragEvent<any, NodeData, any>, d: NodeData) {
  if (!event.active) simulation.alphaTarget(0.3).restart();
  d.fx = d.x;
  d.fy = d.y;
  isDragging = false;
}

function dragged(event: d3.D3DragEvent<any, NodeData, any>, d: NodeData) {
  d.fx = event.x;
  d.fy = event.y;
    isDragging = true;
}

function dragEnded(event: d3.D3DragEvent<any, NodeData, any>, d: NodeData) {
  if (!event.active) simulation.alphaTarget(0);
  if (!isDragging) {
    // 区分单击和双击
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = null;
      handleNodeDoubleClick(d);
    } else {
      clickTimer = window.setTimeout(() => {
        handleNodeClick(d);
        clickTimer = null;
      }, 250);
    }
  } else {
    d.fx = null;
    d.fy = null;
  }
}

function handleNodeClick(node: NodeData) {
  selectedNodeId.value = node.node_id;
  if (!showAllNodes.value) {
    // 记录聚焦历史
    addToFocusHistory(node.node_id);
    centerNodeId.value = node.node_id; // 这会触发 watch 来更新视图
  }
  centerOnNode(node);
}

function handleNodeDoubleClick(node: NodeData) {
  router.push(`/node/${node.node_id}`);
}

// ---- UI 控制函数 ----
function toggleShowAll() {
  showAllNodes.value = !showAllNodes.value;
  // 切换模式时，如果从全部->聚焦，则聚焦于上次选中的节点
  if (!showAllNodes.value && selectedNodeId.value) {
    centerNodeId.value = selectedNodeId.value;
  }
  updateFilteredData();
}

function resetView() {
    if (svg && zoom) {
        const width = +svg.attr("width");
        const height = +svg.attr("height");
        const resetTransform = d3.zoomIdentity
            .translate(width / 2, height / 2)
            .scale(1);
        svg.call(zoom.transform as any, resetTransform);
    }
}

function resetViewOnly() {
    if (svg && zoom) {
        const width = +svg.attr("width");
        const height = +svg.attr("height");
        const resetTransform = d3.zoomIdentity
            .translate(width / 2, height / 2)
            .scale(1);
        svg.call(zoom.transform as any, resetTransform);
    }
}

function centerOnNode(node: NodeData) {
    if (!svg || !zoom || node.x === undefined || node.y === undefined) return;
    const width = +svg.attr("width");
    const height = +svg.attr("height");
    const t = d3.zoomIdentity
        .translate(width / 2, height / 2)
        .scale(1.5) // 放大一点以便看清
        .translate(-node.x, -node.y);
    svg.call(zoom.transform as any, t);
}



// =================================================================
// 6. Vue 生命周期与 Watchers
// =================================================================

watch(() => [props.graphNodes, props.graphRelationships], ([newNodes, newRels]) => {
  console.log('GraphVisualization: 数据变化', { newNodes: newNodes?.length, newRels: newRels?.length });
  
  if (newNodes && newNodes.length > 0) {
    allGraphData.value = buildTreeGraphData(newNodes as NodeData[], newRels as Relationship[]);
    const root = allGraphData.value?.nodes.find(n => n.level === 0);
    if(root) {
      centerNodeId.value = root.node_id;
      selectedNodeId.value = root.node_id;
      // 初始化聚焦历史
      focusHistory = [root.node_id];
      currentFocusIndex = 0;
    }
  } else {
    allGraphData.value = null;
    // 清空图形
    if (g) {
      g.selectAll(".node").remove();
      g.selectAll(".link").remove();
    }
  }
  updateFilteredData();
}, { immediate: true, deep: true });

// 防抖渲染函数
function debouncedRender(data: { nodes: NodeData[], links: d3.SimulationLinkDatum<NodeData>[] }) {
  if (renderTimeout) {
    clearTimeout(renderTimeout);
  }
  renderTimeout = window.setTimeout(() => {
    renderGraph(data);
    renderTimeout = null;
  }, 50); // 50ms防抖
}

watch(filteredGraphData, (newData) => {
  if (newData) {
    debouncedRender(newData);
  }
});

// 监听中心节点变化，在聚焦模式下更新视图
watch(centerNodeId, () => {
  if (!showAllNodes.value) {
    updateFilteredData();
  }
});

onMounted(() => {
  initializeD3();
  window.addEventListener('resize', initializeD3);
});

onUnmounted(() => {
  if (simulation) simulation.stop();
  window.removeEventListener('resize', initializeD3);
  
  // 清理定时器，防止内存泄漏
  if (clickTimer) {
    clearTimeout(clickTimer);
    clickTimer = null;
  }
  if (renderTimeout) {
    clearTimeout(renderTimeout);
    renderTimeout = null;
  }
});
</script>

<style scoped>
.graph-visualization-container {
  position: relative;
  width: 100%;
  height: 100vh; /* 占满整个视口高度 */
  background-color: #f0f2f5;
  overflow: hidden;
}

#knowledge-map-d3 {
  display: block;
  width: 100%;
  height: 100%;
}

.graph-controls {
  position: absolute;
  top: 20px;
  left: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: rgba(255, 255, 255, 0.8);
  padding: 8px 12px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.control-button {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.control-button:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.back-button {
  background-color: #f0f8ff;
  border-color: #1890ff;
  color: #1890ff;
}

.back-button:hover {
  background-color: #e6f7ff;
  border-color: #096dd9;
  color: #096dd9;
}

.reset-button {
  background-color: #fff2f0;
  border-color: #ff4d4f;
  color: #ff4d4f;
}

.reset-button:hover {
  background-color: #ffe7e6;
  border-color: #d9363e;
  color: #d9363e;
}

.focus-info {
  font-size: 14px;
  color: #555;
  font-weight: 500;
}


.graph-empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #9ca3af;
  font-size: 16px;
}

/* D3 元素样式注入 (通过 :deep() 或全局样式) */
:global(.link) {
  stroke: #666;
  stroke-opacity: 0.7;
  stroke-width: 2px;
  stroke-linecap: round;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:global(.link:hover) {
  stroke: #1890ff;
  stroke-width: 3px;
  stroke-opacity: 1;
}

:global(.node circle) {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
  stroke: white;
  stroke-width: 3;
}

:global(.node:hover circle) {
  transform: scale(1.15);
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
}

:global(.node text) {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 11px;
  font-weight: 600;
  fill: white;
  text-shadow: 0 1px 3px rgba(0,0,0,0.7);
  pointer-events: none;
  user-select: none;
  transition: all 0.2s ease-out;
}

:global(.node:hover text) {
  font-size: 12px;
  font-weight: 700;
}
</style>