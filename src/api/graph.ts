//api/graph.ts
import request from "@/utils/request";
import type { AxiosResponse } from 'axios'; 


export interface CreateGraphParams {
  user_id?: number;
  name?: string;
  description?: string;
}

export interface CreateGraphRes {
  code: number;
  message: string;
  data: {
    graph_id: number;
    name: string;
    description: string;
    user_id: number;
  };
}
/** 
 * 创建图谱
 * @param {object} params KnowledgeGraphCreateRequest
 * @param {number} params.user_id 
 * @param {string} params.name 
 * @param {string} params.description 
 * @returns
 */
export function createGraph(params: CreateGraphParams): Promise<AxiosResponse<CreateGraphRes>> {
  return request.post(`/api/graph/create`, params);
}


export interface DeleteGraphRes {
  code: number;
  message: string;
  data: Record<string, unknown>;
}

/** 
 * 删除图谱
 * @param {string} graph_id 
  * @returns
 */
export function deleteGraph(graph_id: number): Promise<AxiosResponse<DeleteGraphRes>> {
  return request.delete(`/api/graph/delete?graph_id=${graph_id}`);
}

// 响应接口
export interface GetGraphDetailsRes {
  code: number;
  message: string;
  data: {
    graph_id: number;
    user_id: number;
    name: string;
    description: string;
    nodes: {
      node_id: number;
      name: string;
      description: string;
      tags: {
        tag_id: number;
        name: string;
      }[];
    }[];
    relationships: {
      rel_id: number;
      parent_id: number;
      child_id: number;
    }[];
  };
}
/** 
 * 获取图谱详情
 * @param {string} graph_id 
  * @returns
 */
export function getGraphDetails(graph_id: number): Promise<AxiosResponse<GetGraphDetailsRes>> {
  return request.get(`/api/graph/details?graph_id=${graph_id}`);
}

export interface GetGraphListRes {
  code: number;
  message: string;
  data: {
    graph_id: number;
    name: string;
    description: string;
    user_id: number;
  }[];
}

/** 
 * 获取图谱列表
 * @param {string} user_id 
  * @returns
 */
export function getGraphList(user_id: number): Promise<AxiosResponse<GetGraphListRes>> {
  return request.get(`/api/graph/list?user_id=${user_id}`);
}

// 参数接口
export interface CreateNodeParams {
  graph_id?: number;
  name?: string;
  description?: string;
}

// 响应接口
export interface CreateNodeRes {
  code: number;
  message: string;
  data: {
    node_id: number;
    graph_id: number;
    name: string;
    description: string;
  };
}

/** 
 * 创建节点
 * @param {object} params KnowledgeNodeCreateRequest
 * @param {number} params.graph_id 
 * @param {string} params.name 
 * @param {string} params.description 
 * @returns
 */
export function createNode(params: CreateNodeParams): Promise<AxiosResponse<CreateNodeRes>> {
  return request.post(`/api/graph/node/create`, params);
}

// 响应接口
export interface DeleteNodeRes {
  code: number;
  message: string;
  data: Record<string, unknown>;
}

/** 
 * 删除节点
 * @param {string} node_id 
  * @returns
 */
export function deleteNode(node_id: number): Promise<AxiosResponse<DeleteNodeRes>> {
  return request.delete(`/api/graph/node/delete?node_id=${node_id}`);
}

// 响应接口
export interface GetNodeListRes {
  code: number;
  message: string;
  data: {
    node_id: number;
    graph_id: number;
    name: string;
    description: string;
    tags: {
      tag_id: number;
      name: string;
    }[];
  }[];
}

/** 
 * 获取节点列表
 * @param {string} graph_id 
  * @param {string} name_filter 
  * @returns
 */
export function getNodeList(graph_id: number, name_filter: string): Promise<AxiosResponse<GetNodeListRes>> {
  return request.get(`/api/graph/node/list?graph_id=${graph_id}&name_filter=${name_filter}`);
}

// 参数接口
export interface UpdateNodeParams {
  node_id?: number;
  name?: string;
  description?: string;
}

// 响应接口
export interface UpdateNodeRes {
  code: number;
  message: string;
  data: {
    node_id: number;
    graph_id: number;
    name: string;
    description: string;
  };
}

/** 
 * 更新节点
 * @param {object} params KnowledgeNodeUpdateRequest
 * @param {number} params.node_id 
 * @param {string} params.name 
 * @param {string} params.description 
 * @returns
 */
export function updateNode(params: UpdateNodeParams): Promise<AxiosResponse<UpdateNodeRes>> {
  return request.post(`/api/graph/node/update`, params);
}

// 参数接口
export interface CreateRelationshipParams {
  graph_id?: number;
  parent_id?: number;
  child_id?: number;
}

// 响应接口
export interface CreateRelationshipRes {
  code: number;
  message: string;
  data: {
    rel_id: number;
    graph_id: number;
    parent_id: number;
    child_id: number;
  };
}

/** 
 * 创建关系
 * @param {object} params GraphRelationshipCreateRequest
 * @param {number} params.graph_id 
 * @param {number} params.parent_id 
 * @param {number} params.child_id 
 * @returns
 */
export function createRelationship(params: CreateRelationshipParams): Promise<AxiosResponse<CreateRelationshipRes>> {
  return request.post(`/api/graph/relationship/create`, params);
}

// 响应接口
export interface DeleteRelationshipRes {
  code: number;
  message: string;
  data: Record<string, unknown>;
}

/** 
 * 删除关系
 * @param {string} rel_id 
  * @returns
 */
export function deleteRelationship(rel_id: number): Promise<AxiosResponse<DeleteRelationshipRes>> {
  return request.delete(`/api/graph/relationship/delete?rel_id=${rel_id}`);
}

// 参数接口
export interface AddTagToNodeParams {
  node_id?: number;
  tag_id?: number;
}

// 响应接口
export interface AddTagToNodeRes {
  code: number;
  message: string;
  data: Record<string, unknown>;
}

/** 
 * 添加标签到节点
 * @param {object} params NodeTagAddRequest
 * @param {number} params.node_id 
 * @param {number} params.tag_id 
 * @returns
 */
export function addTagToNode(params: AddTagToNodeParams): Promise<AxiosResponse<AddTagToNodeRes>> {
  return request.post(`/api/graph/tag/addToNode`, params);
}

// 这个接口可能出问题

// 参数接口
export interface RemoveTagFromNodeParams {
  node_id?: number;
  tag_id?: number;
}

// 响应接口
export interface RemoveTagFromNodeRes {
  code: number;
  message: string;
  data: Record<string, unknown>;
}

/** 
 * 移除节点标签
 * @param {object} params NodeTagRemoveRequest
 * @param {number} params.node_id 
 * @param {number} params.tag_id 
 * @returns
 */
export function removeTagFromNode(params: RemoveTagFromNodeParams): Promise<AxiosResponse<RemoveTagFromNodeRes>> {
  return request.delete(`/api/graph/tag/removeFromNode`, {
    data: params,
    headers: {
      'Content-Type': 'application/json'
    }
  });
}


// 参数接口
export interface UpdateGraphParams {
  graph_id?: number;
  name?: string;
  description?: string;
}

// 响应接口
export interface UpdateGraphRes {
  code: number;
  message: string;
  data: {
    graph_id: number;
    name: string;
    description: string;
    user_id: number;
  };
}

/** 
 * 更新图谱
 * @param {object} params KnowledgeGraphUpdateRequest
 * @param {number} params.graph_id 
 * @param {string} params.name 
 * @param {string} params.description 
 * @returns
 */
export function updateGraph(params: UpdateGraphParams): Promise<AxiosResponse<UpdateGraphRes>> {
  return request.post(`/api/graph/update`, params);
}


// 响应接口
export interface GetNodeByIdRes {
  code: number;
  message: string;
  data: {
    node_id: number;
    graph_id: number;
    name: string;
    description: string;
    tags: {
      tag_id: number;
      name: string;
    }[];
    creator_id?: number;
    creator_name?: string;
  };
}

/** 
 * 根据node_id获取节点详情
 * @param {string} node_id 
  * @returns
 */
export function getNodeById(node_id: number): Promise<AxiosResponse<GetNodeByIdRes>> {
  return request.get(`/api/graph/node/detail?node_id=${node_id}`);
}