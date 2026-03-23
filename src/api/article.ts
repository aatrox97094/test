//api/article.ts
import request from "@/utils/request";
import type { AxiosResponse } from 'axios'; 

// 响应接口 - 获取文章列表
export interface GetArticleListRes {
  code: number;
  message: string;
  data: {
    total: number;
    list: {
      /*文章基本信息 */
      articleInfo: {
        /*文章唯一ID，主键 */
        articleId: number;
        /*上传者ID（外键关联用户表） */
        userId: number;
        /*文章标题 */
        title: string;
        /*编辑器类型: markdown, rich_text */
        editorType: string;
        /*数据状态: 0-正常, 1-已删除(逻辑删除) */
        state: number;
        /*浏览量 */
        viewCount: number;
        /*作者信息 */
        author: {
          /*用户唯一ID，主键 */
          userId: number;
          /*用户名，唯一标识 */
          userName: string;
          /*加密存储的密码 */
          userPassword: string;
          /*用户邮箱，唯一标识 */
          userEmail: string;
          /*用户头像路径 */
          userPhoto: string;
          /*是否为管理员: 0-普通用户, 1-管理员 */
          isManager: number;
          /*数据状态: 0-正常, 1-已删除(逻辑删除) */
          state: number;
        };
      };
      /*文章内容摘要（前200字） */
      summary: string;
      /*标签列表 */
      tags: {
        /*标签ID，主键 */
        tagId: number;
        /*标签名（唯一） */
        tagName: string;
      }[];
      /*封面图片URL */
      coverImage: string;
      /*阅读量 */
      viewCount: number;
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
 * 分页查询文章列表
 * @param {number} pageNum
 * @param {number} pageSize
 * @returns
 */
export function getArticleList(pageNum: number, pageSize: number): Promise<AxiosResponse<GetArticleListRes>> {
  return request.get(`/article/list?pageNum=${pageNum}&pageSize=${pageSize}`);
}

// 响应接口 - 获取文章详情
export interface GetArticleDetailRes {
  code: number;
  message: string;
  data: {
    articleInfo: {
      /*文章唯一ID，主键 */
      articleId: number;
      /*上传者ID（外键关联用户表） */
      userId: number;
      /*文章标题 */
      title: string;
      /*编辑器类型: markdown, rich_text */
      editorType: string;
      /*数据状态: 0-正常, 1-已删除(逻辑删除) */
      state: number;
      /*浏览量 */
      viewCount: number;
      /* */
      author: {
        /*用户唯一ID，主键 */
        userId: number;
        /*用户名，唯一标识 */
        userName: string;
        /*加密存储的密码 */
        userPassword: string;
        /*用户邮箱，唯一标识 */
        userEmail: string;
        /*用户头像路径 */
        userPhoto: string;
        /*是否为管理员: 0-普通用户, 1-管理员 */
        isManager: number;
        /*数据状态: 0-正常, 1-已删除(逻辑删除) */
        state: number;
      };
    };
    /*文章内容 */
    content: string;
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
 * 获取文章详情
 * @param {number} articleId
 * @returns
 */
export function getArticleDetail(articleId: number): Promise<AxiosResponse<GetArticleDetailRes>> {
  return request.get(`/article/detail?articleId=${articleId}`);
}

// 响应接口 - 搜索文章（已废弃，使用新的专用搜索API）
export interface SearchArticlesRes {
  code: number;
  message: string;
  data: {
    /*文章唯一ID，主键 */
    articleId: number;
    /*上传者ID（外键关联用户表） */
    userId: number;
    /*文章标题 */
    title: string;
    /*编辑器类型: markdown, rich_text */
    editorType: string;
    /*数据状态: 0-正常, 1-已删除(逻辑删除) */
    state: number;
    /*浏览量 */
    viewCount: number;
    author: {
      /*用户唯一ID，主键 */
      userId: number;
      /*用户名，唯一标识 */
      userName: string;
      /*用户邮箱，唯一标识 */
      userEmail: string;
      /*用户头像路径 */
      userPhoto: string;
      /*是否为管理员: 0-普通用户, 1-管理员 */
      isManager: number;
    };
  }[];
}

/**
 * 搜索文章（已废弃，使用新的专用搜索API）
 * @param {string} keyword 搜索关键词
 * @param {string} searchType 搜索类型: 'title', 'content', 'author'
 * @returns
 */
export function searchArticles(keyword: string, searchType: string = 'title'): Promise<AxiosResponse<SearchArticlesRes>> {
  return request.get(`/article/search?keyword=${keyword}&searchType=${searchType}`);
}

// 新增文章创建请求的接口定义
export interface ArticleCreateRequest {
  title: string;
  editorType: 'markdown' | 'rich_text';
  content: string;
  tags?: number[]; // 标签ID数组，可选
}

// 响应接口 (后端返回的 ResultString)
export interface ResultStringRes {
  code: number;
  message: string;
  data: string;
}

/**
 * 创建文章
 * @param {number} userId 上传者ID
 * @param {ArticleCreateRequest} params 文章创建请求体
 * @returns
 */
export function createArticle(userId: number, params: ArticleCreateRequest): Promise<AxiosResponse<ResultStringRes>> {
  return request.post(`/article/create?userId=${userId}`, params);
}


// 响应接口 - 获取所有标签 
export interface GetAllTagsRes {
  code: number;
  message: string;
  data: {
    /*标签ID，主键 */
    tagId: number;
    /*标签名（唯一） */
    tagName: string;
  }[];
}
/**
 * 获取所有标签
 * @returns
 */
export function getAllTags(): Promise<AxiosResponse<GetAllTagsRes>> {
  return request.get(`/article/tags`);
}

// 响应接口 - 创建新标签 (修正返回类型)
export interface CreateTagRes {
  code: number;
  message: string;
  data: {
    /*标签ID，主键 */
    tagId: number;
    /*标签名（唯一） */
    tagName: string;
  };
}
/**
 * 创建新标签
 * @param {string} tagName
 * @returns
 */
export function createTag(tagName: string): Promise<AxiosResponse<CreateTagRes>> { 
  return request.post(`/article/tags/create?tagName=${encodeURIComponent(tagName)}`);
}

// 响应接口 - 搜索标签 (修正返回类型)
export interface SearchTagsRes {
  code: number;
  message: string;
  data: {
    /*标签ID，主键 */
    tagId: number;
    /*标签名（唯一） */
    tagName: string;
  }[];
}

/**
 * 搜索标签
 * @param {string} tagName
 * @returns
 */
export function searchTags(tagName: string): Promise<AxiosResponse<SearchTagsRes>> { // <-- 修正这里
  return request.get(`/article/tags/search?tagName=${tagName}`);
}


// 响应接口 - 根据用户ID查询文章列表
export interface GetArticlesByUserIdRes {
  code: number;
  message: string;
  data: {
    /*文章唯一ID，主键 */
    articleId: number;
    /*上传者ID（外键关联用户表） */
    userId: number;
    /*文章标题 */
    title: string;
    /*编辑器类型: markdown, rich_text */
    editorType: string;
    /*数据状态: 0-正常, 1-已删除(逻辑删除) */
    state: number; 
    /*浏览量 */
    viewCount: number;
    author: {
      /*用户唯一ID，主键 */
      userId: number;
      /*用户名，唯一标识 */
      userName: string;
      /*加密存储的密码 */
      userPassword: string;
      /*用户邮箱，唯一标识 */
      userEmail: string;
      /*用户头像路径 */
      userPhoto: string;
      /*是否为管理员: 0-普通用户, 1-管理员 */
      isManager: number;
      /*数据状态: 0-正常, 1-已删除(逻辑删除) */
      state: number;
    };
    
    updateTime?: string;
  }[];
}

/**
 * 根据用户ID查询文章列表
 * @param {number} userId
 * @returns
 */
export function getArticlesByUserId(userId: number): Promise<AxiosResponse<GetArticlesByUserIdRes>> {
  return request.get(`/article/user?userId=${userId}`);
}

// 参数接口 - 更新文章
export interface UpdateArticleParams {
  /*文章ID */
  articleId: number;
  /*文章标题 */
  title: string;
  /*编辑器类型: markdown, rich_text */
  editorType: string;
  /*文章内容 */
  content: string;
  /*标签ID数组  */
  tags?: number[]; 
}

// 响应接口 - 更新文章
export interface UpdateArticleRes {
  code: number;
  message: string;
  data: string; 
}

/**
 * 更新文章
 * @param {number} userId
 * @param {object} params 
 * @returns
 */
export function updateArticle(userId: number, params: UpdateArticleParams): Promise<AxiosResponse<UpdateArticleRes>> {
  return request.post(`/article/update?userId=${userId}`, params);
}


// 响应接口 - 删除文章
export interface DeleteArticleRes {
  code: number;
  message: string;
  data: string;
}

/**
 * 删除文章
 * @param {number} userId
 * @param {number} articleId
 * @returns
 */
export function deleteArticle(userId: number, articleId: number): Promise<AxiosResponse<DeleteArticleRes>> { 
  return request.post(`/article/delete?userId=${userId}&articleId=${articleId}`);
}


// 响应接口 - 根据作者搜索文章
export interface SearchArticlesByAuthorRes {
  code: number;
  message: string;
  data: {
    articleInfo: {
      articleId: number;
      userId: number;
      title: string;
      editorType: string;
      state: number;
      viewCount: number;
      author: {
        userId: number;
        userName: string;
        userPassword: string;
        userEmail: string;
        userPhoto: string;
        isManager: number;
        state: number;
      };
    };
    summary: string;
    tags: {
      tagId: number;
      tagName: string;
    }[];
    coverImage: string;
    viewCount: number;
  }[];
}

/** 
 * 根据作者搜索文章
 * @param {string} authorName 
 * @returns
 */
export function searchArticlesByAuthor(authorName: string): Promise<AxiosResponse<SearchArticlesByAuthorRes>> {
  return request.get(`/article/search/author?authorName=${authorName}`);
}

// 响应接口 - 根据内容搜索文章
export interface SearchArticlesByContentRes {
  code: number;
  message: string;
  data: {
    articleInfo: {
      articleId: number;
      userId: number;
      title: string;
      editorType: string;
      state: number;
      viewCount: number;
      author: {
        userId: number;
        userName: string;
        userPassword: string;
        userEmail: string;
        userPhoto: string;
        isManager: number;
        state: number;
      };
    };
    summary: string;
    tags: {
      tagId: number;
      tagName: string;
    }[];
    coverImage: string;
    viewCount: number;
  }[];
}

/** 
 * 根据内容搜索文章
 * @param {string} content 
 * @returns
 */
export function searchArticlesByContent(content: string): Promise<AxiosResponse<SearchArticlesByContentRes>> {
  return request.get(`/article/search/content?content=${content}`);
}

// 响应接口 - 根据标签搜索文章
export interface SearchArticlesByTagRes {
  code: number;
  message: string;
  data: {
    articleInfo: {
      articleId: number;
      userId: number;
      title: string;
      editorType: string;
      state: number;
      viewCount: number;
      author: {
        userId: number;
        userName: string;
        userPassword: string;
        userEmail: string;
        userPhoto: string;
        isManager: number;
        state: number;
      };
    };
    summary: string;
    tags: {
      tagId: number;
      tagName: string;
    }[];
    coverImage: string;
    viewCount: number;
  }[];
}

/** 
 * 根据标签搜索文章
 * @param {string} tagName 
 * @returns
 */
export function searchArticlesByTag(tagName: string): Promise<AxiosResponse<SearchArticlesByTagRes>> {
  return request.get(`/article/search/tag?tagName=${tagName}`);
}

// 响应接口 - 根据标签ID搜索文章
export interface SearchArticlesByTagIdRes {
  code: number;
  message: string;
  data: {
    articleInfo: {
      articleId: number;
      userId: number;
      title: string;
      editorType: string;
      state: number;
      viewCount: number;
      author: {
        userId: number;
        userName: string;
        userPassword: string;
        userEmail: string;
        userPhoto: string;
        isManager: number;
        state: number;
      };
    };
    summary: string;
    tags: {
      tagId: number;
      tagName: string;
    }[];
    coverImage: string;
    viewCount: number;
  }[];
}

/** 
 * 根据标签ID搜索文章
 * @param {number} tagId 
 * @returns
 */
export function searchArticlesByTagId(tagId: number): Promise<AxiosResponse<SearchArticlesByTagIdRes>> {
  return request.get(`/article/search/tagId?tagId=${tagId}`);
}

// 响应接口 - 根据标题搜索文章
export interface SearchArticlesByTitleRes {
  code: number;
  message: string;
  data: {
    articleInfo: {
      articleId: number;
      userId: number;
      title: string;
      editorType: string;
      state: number;
      viewCount: number;
      author: {
        userId: number;
        userName: string;
        userPassword: string;
        userEmail: string;
        userPhoto: string;
        isManager: number;
        state: number;
      };
    };
    summary: string;
    tags: {
      tagId: number;
      tagName: string;
    }[];
    coverImage: string;
    viewCount: number;
  }[];
}

/** 
 * 根据标题搜索文章
 * @param {string} title 
 * @returns
 */
export function searchArticlesByTitle(title: string): Promise<AxiosResponse<SearchArticlesByTitleRes>> {
  return request.get(`/article/search/title?title=${title}`);
}

// 响应接口 - 获取文章统计信息
export interface GetArticleStatsRes {
  code: number;
  message: string;
  data: {
    /*热门文章列表（按阅读量排序） */
    topArticles: {
      /*文章唯一ID，主键 */
      articleId: number;
      /*上传者ID（外键关联用户表） */
      userId: number;
      /*文章标题 */
      title: string;
      /*编辑器类型: markdown, rich_text */
      editorType: string;
      /*数据状态: 0-正常, 1-已删除(逻辑删除) */
      state: number;
      /*浏览量 */
      viewCount: number;
      /* */
      author: {
        /*用户唯一ID，主键 */
        userId: number;
        /*用户名，唯一标识 */
        userName: string;
        /*加密存储的密码 */
        userPassword: string;
        /*用户邮箱，唯一标识 */
        userEmail: string;
        /*用户头像路径 */
        userPhoto: string;
        /*是否为管理员: 0-普通用户, 1-管理员 */
        isManager: number;
        /*数据状态: 0-正常, 1-已删除(逻辑删除) */
        state: number;
      };
    }[];
    /*热门作者列表（按总阅读量排序） */
    topAuthors: {
      /*用户唯一ID，主键 */
      userId: number;
      /*用户名，唯一标识 */
      userName: string;
      /*加密存储的密码 */
      userPassword: string;
      /*用户邮箱，唯一标识 */
      userEmail: string;
      /*用户头像路径 */
      userPhoto: string;
      /*是否为管理员: 0-普通用户, 1-管理员 */
      isManager: number;
      /*数据状态: 0-正常, 1-已删除(逻辑删除) */
      state: number;
    }[];
    /*文章数量 */
    articleCount: number;
    /*作者数量 */
    authorCount: number;
    /*热门标签列表（按使用次数排序） */
    topTags: {
      /*标签ID，主键 */
      tagId: number;
      /*标签名（唯一） */
      tagName: string;
    }[];
    /*标签数量 */
    tagCount: number;
  };
}

/** 
 * 获取文章统计信息
 * @param {number} topArticlesLimit 
 * @param {number} topAuthorsLimit 
 * @param {number} topTagsLimit 
 * @returns
 */
export function getArticleStats(topArticlesLimit: number, topAuthorsLimit: number, topTagsLimit: number): Promise<AxiosResponse<GetArticleStatsRes>> {
  return request.get(`/article/stats?topArticlesLimit=${topArticlesLimit}&topAuthorsLimit=${topAuthorsLimit}&topTagsLimit=${topTagsLimit}`);
}