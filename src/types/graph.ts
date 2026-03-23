// src/types/graph.ts

export interface NodeData {
  id: string;
  label: string;
  // D3 force layout 会自动添加这些属性，我们在此声明以便TypeScript识别
  x?: number;
  y?: number;
  vx?: number; // velocity x
  vy?: number; // velocity y
  fx?: number | null; // fixed x
  fy?: number | null; // fixed y

  // 节点自定义属性
  color?: string; // 节点颜色
  size?: number;  // 节点大小 (半径)
  isRoot?: boolean; // 是否是根节点
  isOrphan?: boolean; // 是否是游离节点
  // 如果API返回的节点对象包含复杂或不确定的数据，可以用any或更具体的类型
  apiData?: any;
}

export interface EdgeData {
  id: string; // 边的唯一ID
  source: string; // 边的起点节点ID (原始ID字符串)
  target: string; // 边的终点节点ID (原始ID字符串)

  // 边自定义属性
  label?: string; // 边上的文本标签
  color?: string; // 边颜色
  width?: number; // 边宽度
  apiData?: any;
}