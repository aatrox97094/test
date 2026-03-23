// src/api/problems.ts

import request from '@/utils/request'; 
import type { AxiosResponse } from 'axios';

// 响应接口
export interface GetProblemsByPageRes {
  code: number;
  message: string;
  data: {
    total: number;
    list: {
      /*题目ID */
      id: number;
      /*题目标题 */
      title: string;
      /*题目描述 */
      description: string;
      /*难度等级 */
      difficulty: string;
      /*知识点分类 */
      category: string;
      /*编程语言 */
      language: string;
      /*时间限制(毫秒) */
      timeLimit: number;
      /*内存限制(MB) */
      memoryLimit: number;
      /*创建者ID */
      createdBy: number;
      /*标签列表 */
      tags: {
        /*标签ID，主键 */
        tagId: number;
        /*标签名（唯一） */
        tagName: string;
      }[];
    }[];
    pageNum: number;
    pageSize: number;
    size: number;
    startRow: number;
    endRow: number;
    pages: number;
    prePage: number;
    nextPage: number;
    isFirstPage: boolean;
    isLastPage: boolean;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
    navigatePages: number;
    navigatepageNums: Record<string, unknown>[];
    navigateFirstPage: number;
    navigateLastPage: number;
  };
}

/** 
 * 获取题目列表
 * @param {string} pageNum 
  * @param {string} pageSize 
  * @returns
 */
export function getProblemsByPage(pageNum: number, pageSize: number): Promise<AxiosResponse<GetProblemsByPageRes>> {
  return request.get(`/api/oj/problems?pageNum=${pageNum}&pageSize=${pageSize}`);
}


// 响应接口
export interface GetProblemsByTitleRes {
  code: number;
  message: string;
  data: {
    /*题目ID */
    id: number;
    /*题目标题 */
    title: string;
    /*题目描述 */
    description: string;
    /*难度等级 */
    difficulty: string;
    /*知识点分类 */
    category: string;
    /*编程语言 */
    language: string;
    /*时间限制(毫秒) */
    timeLimit: number;
    /*内存限制(MB) */
    memoryLimit: number;
    /*创建者ID */
    createdBy: number;
    /*标签列表 */
    tags: {
      /*标签ID，主键 */
      tagId: number;
      /*标签名（唯一） */
      tagName: string;
    }[];
  }[];
}

/** 
 * 按标题查题目
 * @param {string} title 
  * @returns
 */
export function getProblemsByTitle(title: string): Promise<AxiosResponse<GetProblemsByTitleRes>> {
  return request.get(`/api/oj/problems/search/title?title=${title}`);
}


export interface GetProblemsByDifficultyRes {
  code: number;
  message: string;
  data: {
    /*题目ID */
    id: number;
    /*题目标题 */
    title: string;
    /*题目描述 */
    description: string;
    /*难度等级 */
    difficulty: string;
    /*知识点分类 */
    category: string;
    /*编程语言 */
    language: string;
    /*时间限制(毫秒) */
    timeLimit: number;
    /*内存限制(MB) */
    memoryLimit: number;
    /*创建者ID */
    createdBy: number;
    /*标签列表 */
    tags: {
      /*标签ID，主键 */
      tagId: number;
      /*标签名（唯一） */
      tagName: string;
    }[];
  }[];
}

/** 
 * 根据难度获取题目
 * @param {string} difficulty 
  * @returns
 */
export function getProblemsByDifficulty(difficulty: string): Promise<AxiosResponse<GetProblemsByDifficultyRes>> {
  return request.get(`/api/oj/problems/difficulty/${difficulty}`);
}

export interface GetProblemsByTagRes {
  code: number;
  message: string;
  data: {
    /*题目ID */
    id: number;
    /*题目标题 */
    title: string;
    /*题目描述 */
    description: string;
    /*难度等级 */
    difficulty: string;
    /*知识点分类 */
    category: string;
    /*编程语言 */
    language: string;
    /*时间限制(毫秒) */
    timeLimit: number;
    /*内存限制(MB) */
    memoryLimit: number;
    /*创建者ID */
    createdBy: number;
    /*标签列表 */
    tags: {
      /*标签ID，主键 */
      tagId: number;
      /*标签名（唯一） */
      tagName: string;
    }[];
  }[];
}

/** 
 * 按标签查题目
 * @param {string} tagId 
  * @returns
 */
export function getProblemsByTag(tagId: number): Promise<AxiosResponse<GetProblemsByTagRes>> {
  return request.get(`/api/oj/problems/tag/${tagId}`);
}


// 响应接口
export interface GetProblemByIdRes {
  code: number;
  message: string;
  data: {
    /*题目ID */
    id: number;
    /*题目标题 */
    title: string;
    /*题目描述 */
    description: string;
    /*难度等级 */
    difficulty: string;
    /*知识点分类 */
    category: string;
    /*编程语言 */
    language: string;
    /*时间限制(毫秒) */
    timeLimit: number;
    /*内存限制(MB) */
    memoryLimit: number;
    /*创建者ID */
    createdBy: number;
    /*创建时间 */
    createdTime: Record<string, unknown>;
    /*更新时间 */
    updatedTime: Record<string, unknown>;
    /*状态: 0-正常, 1-禁用 */
    state: number;
  };
}

/** 
 * 获取题目详情
 * @param {string} id 
  * @returns
 */
export function getProblemById(id: number): Promise<AxiosResponse<GetProblemByIdRes>> {
  return request.get(`/api/oj/problems/${id}`);
}

// 响应接口
export interface GetSampleTestCasesByProblemIdRes {
  code: number;
  message: string;
  data: {
    /*测试用例ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*输入数据 */
    inputData: string;
    /*期望输出 */
    expectedOutput: string;
    /*是否为样例: 0-否, 1-是 */
    isSample: number;
    /*创建时间 */
    createdTime: Record<string, unknown>;
  }[];
}

/** 
 * 获取题目的样例测试用例
 * @param {string} problemId 
  * @returns
 */
export function getSampleTestCasesByProblemId(problemId: number): Promise<AxiosResponse<GetSampleTestCasesByProblemIdRes>> {
  return request.get(`/api/oj/testcases/problem/${problemId}/sample`);
}

// 参数接口
export interface SubmitCodeParams {
  /*题目ID */
  problemId: number;
  /*用户ID */
  userId: number;
  /*提交的代码 */
  code: string;
  /*编程语言 */
  language: string;
}

// 响应接口
export interface SubmitCodeRes {
  code: number;
  message: string;
  data: {
    /*提交ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*用户ID */
    userId: number;
    /*提交的代码 */
    code: string;
    /*编程语言 */
    language: string;
    /*评测状态 */
    status: string;
    /*执行时间(毫秒) */
    executionTime: number;
    /*内存使用(MB) */
    memoryUsed: number;
    /*通过的测试用例数 */
    passedCases: number;
    /*总测试用例数 */
    totalCases: number;
    /*错误信息 */
    errorMessage: string;
    /*提交时间 */
    submittedTime: Record<string, unknown>;
  };
}

/** 
 * 提交代码
 * @param {object} params 代码提交请求
 * @param {number} params.problemId 题目ID
 * @param {number} params.userId 用户ID
 * @param {string} params.code 提交的代码
 * @param {string} params.language 编程语言
 * @returns
 */
export function submitCode(params: SubmitCodeParams): Promise<AxiosResponse<SubmitCodeRes>> {
  return request.post(`/api/oj/submissions`, params);
}


// 响应接口
export interface GetSubmissionsByUserIdRes {
  code: number;
  message: string;
  data: {
    /*提交ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*用户ID */
    userId: number;
    /*提交的代码 */
    code: string;
    /*编程语言 */
    language: string;
    /*评测状态 */
    status: string;
    /*执行时间(毫秒) */
    executionTime: number;
    /*内存使用(MB) */
    memoryUsed: number;
    /*通过的测试用例数 */
    passedCases: number;
    /*总测试用例数 */
    totalCases: number;
    /*错误信息 */
    errorMessage: string;
    /*提交时间 */
    submittedTime: Record<string, unknown>;
  }[];
}
/** 
 * 获取用户的提交记录
 * @param {string} userId 
  * @returns
 */
export function getSubmissionsByUserId(userId: number): Promise<AxiosResponse<GetSubmissionsByUserIdRes>> {
  return request.get(`/api/oj/submissions/user/${userId}`);
}


export interface GetSubmissionsByUserIdAndProblemIdRes {
  code: number;
  message: string;
  data: {
    /*提交ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*用户ID */
    userId: number;
    /*提交的代码 */
    code: string;
    /*编程语言 */
    language: string;
    /*评测状态 */
    status: string;
    /*执行时间(毫秒) */
    executionTime: number;
    /*内存使用(MB) */
    memoryUsed: number;
    /*通过的测试用例数 */
    passedCases: number;
    /*总测试用例数 */
    totalCases: number;
    /*错误信息 */
    errorMessage: string;
    /*提交时间 */
    submittedTime: Record<string, unknown>;
  }[];
}

/** 
 * 获取用户对特定题目的提交记录
 * @param {string} userId 
  * @param {string} problemId 
  * @returns
 */
export function getSubmissionsByUserIdAndProblemId(userId: number, problemId: number): Promise<AxiosResponse<GetSubmissionsByUserIdAndProblemIdRes>> {
  return request.get(`/api/oj/submissions/user/${userId}/problem/${problemId}`);
}

// 响应接口
export interface GetSubmissionByIdRes {
  code: number;
  message: string;
  data: {
    /*提交ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*用户ID */
    userId: number;
    /*提交的代码 */
    code: string;
    /*编程语言 */
    language: string;
    /*评测状态 */
    status: string;
    /*执行时间(毫秒) */
    executionTime: number;
    /*内存使用(MB) */
    memoryUsed: number;
    /*通过的测试用例数 */
    passedCases: number;
    /*总测试用例数 */
    totalCases: number;
    /*错误信息 */
    errorMessage: string;
    /*提交时间 */
    submittedTime: Record<string, unknown>;
  };
}

/** 
 * 获取提交记录详情
 * @param {string} id 
  * @returns
 */
export function getSubmissionById(id: number): Promise<AxiosResponse<GetSubmissionByIdRes>> {
  return request.get(`/api/oj/submissions/${id}`);
}


// 参数接口
export interface CreateProblemParams {
  /*题目标题 */
  title: string;
  /*题目描述 */
  description: string;
  /*难度等级 */
  difficulty: string;
  /*知识点分类 */
  category: string;
  /*编程语言 */
  language: string;
  /*时间限制(毫秒) */
  timeLimit?: number;
  /*内存限制(MB) */
  memoryLimit?: number;
  tagIds?: Record<string, unknown>[];
}

// 响应接口
export interface CreateProblemRes {
  code: number;
  message: string;
  data: {
    /*题目ID */
    id: number;
    /*题目标题 */
    title: string;
    /*题目描述 */
    description: string;
    /*难度等级 */
    difficulty: string;
    /*知识点分类 */
    category: string;
    /*编程语言 */
    language: string;
    /*时间限制(毫秒) */
    timeLimit: number;
    /*内存限制(MB) */
    memoryLimit: number;
    /*创建者ID */
    createdBy: number;
    /*标签列表 */
    tags: {
      /*标签ID，主键 */
      tagId: number;
      /*标签名（唯一） */
      tagName: string;
    }[];
  };
}

/** 
 * 创建题目
 * @param {object} params 创建题目请求
 * @param {string} params.title 题目标题
 * @param {string} params.description 题目描述
 * @param {string} params.difficulty 难度等级
 * @param {string} params.category 知识点分类
 * @param {string} params.language 编程语言
 * @param {number} params.timeLimit 时间限制(毫秒)
 * @param {number} params.memoryLimit 内存限制(MB)
 * @param {array} params.tagIds 
 * @returns
 */
export function createProblem(params: CreateProblemParams): Promise<AxiosResponse<CreateProblemRes>> {
  return request.post(`/api/oj/problems`, params);
}

// 参数接口
export interface UpdateProblemParams {
  /*题目ID */
  id: number;
  /*题目标题 */
  title?: string;
  /*题目描述 */
  description?: string;
  /*难度等级 */
  difficulty?: string;
  /*知识点分类 */
  category?: string;
  /*编程语言 */
  language?: string;
  /*时间限制(毫秒) */
  timeLimit?: number;
  /*内存限制(MB) */
  memoryLimit?: number;
  /*标签ID数组 */
  tagIds?: Record<string, unknown>[];
}
// 响应接口
export interface UpdateProblemRes {
  code: number;
  message: string;
  data: boolean;
}
/** 
 * 编辑题目
 * @param {string} id 
  * @param {object} params 题目更新请求
 * @param {number} params.id 题目ID
 * @param {string} params.title 题目标题
 * @param {string} params.description 题目描述
 * @param {string} params.difficulty 难度等级
 * @param {string} params.category 知识点分类
 * @param {string} params.language 编程语言
 * @param {number} params.timeLimit 时间限制(毫秒)
 * @param {number} params.memoryLimit 内存限制(MB)
 * @param {array} params.tagIds 标签ID数组
 * @returns
 */
export function updateProblem(id: number, params: UpdateProblemParams): Promise<AxiosResponse<UpdateProblemRes>> {
  return request.put(`/api/oj/problems/${id}`, params);
}

// 参数接口
export interface CreateTestCaseParams {
  /*题目ID */
  problemId: number;

  /*输入数据 */
  inputData?: string;

  /*期望输出 */
  expectedOutput: string;

  /*是否为样例: 0-否, 1-是 */
  isSample?: number;
}

// 响应接口
export interface CreateTestCaseRes {
  code: number;
  message: string;
  data: {
    /*测试用例ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*输入数据 */
    inputData: string;
    /*期望输出 */
    expectedOutput: string;
    /*是否为样例: 0-否, 1-是 */
    isSample: number;
    /*创建时间 */
    createdTime: Record<string, unknown>;
  };
}

/** 
 * 创建测试用例
 * @param {object} params 创建测试用例请求
 * @param {number} params.problemId 题目ID
 * @param {string} params.inputData 输入数据
 * @param {string} params.expectedOutput 期望输出
 * @param {number} params.isSample 是否为样例: 0-否, 1-是
 * @returns
 */
export function createTestCase(params: CreateTestCaseParams): Promise<AxiosResponse<CreateTestCaseRes>> {
  return request.post(`/api/oj/testcases`, params);
}

// 响应接口
export interface GetTestCasesByProblemIdRes {
  code: number;
  message: string;
  data: {
    /*测试用例ID */
    id: number;
    /*题目ID */
    problemId: number;
    /*输入数据 */
    inputData: string;
    /*期望输出 */
    expectedOutput: string;
    /*是否为样例: 0-否, 1-是 */
    isSample: number;
    /*创建时间 */
    createdTime: Record<string, unknown>;
  }[];
}

/** 
 * 获取题目的测试用例
 * @param {string} problemId 
  * @returns
 */
export function getTestCasesByProblemId(problemId: number): Promise<AxiosResponse<GetTestCasesByProblemIdRes>> {
  return request.get(`/api/oj/testcases/problem/${problemId}`);
}

// 响应接口
export interface GetAllCategoriesRes {
  /* */
  code: number;

  /* */
  message: string;

  /* */
  data: Record<string, unknown>[];
}

/** 
 * 获取所有题目分类
 * @returns
 */
export function getAllCategories(): Promise<AxiosResponse<GetAllCategoriesRes>> {
  return request.get(`/api/oj/problems/categories`);
}

// 响应接口
export interface GetProblemsByCategoryRes {
  code: number;
  message: string;
  data: {
    /*题目ID */
    id: number;
    /*题目标题 */
    title: string;
    /*题目描述 */
    description: string;
    /*难度等级 */
    difficulty: string;
    /*知识点分类 */
    category: string;
    /*编程语言 */
    language: string;
    /*时间限制(毫秒) */
    timeLimit: number;
    /*内存限制(MB) */
    memoryLimit: number;
    /*创建者ID */
    createdBy: number;
    /*标签列表 */
    tags: {
      /*标签ID，主键 */
      tagId: number;
      /*标签名（唯一） */
      tagName: string;
    }[];
  }[];
}

/** 
 * 根据分类获取题目
 * @param {string} category 分类名称
 * @returns
 */
export function getProblemsByCategory(category: string): Promise<AxiosResponse<GetProblemsByCategoryRes>> {
  return request.get(`/api/oj/problems/category/${category}`);
}