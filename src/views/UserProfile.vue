<template>
  <div class="profile-container">
    <!-- 页面头部 -->
    <div class="profile-header">
      <h2 class="page-title">
        <UserOutlined class="title-icon" />
        个人中心
      </h2>
      <div class="header-actions">
        <a-button type="primary" @click="refreshAllData" :loading="refreshing">
          <template #icon><ReloadOutlined /></template>
          刷新数据
        </a-button>
      </div>
    </div>

    <div v-if="user" class="profile-content-wrapper">
      <!-- 左侧用户信息卡片 -->
      <a-card class="user-info-card elegant-card profile-sidebar">
        <template #title>
          <div class="card-header">
            <UserOutlined class="header-icon" />
            基本信息
          </div>
        </template>
        
        <!-- 头像区域 -->
        <div class="sidebar-avatar-area">
          <div class="avatar-container">
            <img :src="photoUrl" alt="用户头像" class="user-avatar" />
            <div class="avatar-overlay">
              <a-upload :before-upload="beforeUpload" :show-upload-list="false" class="upload-btn-wrapper">
                <a-button type="primary" size="small" class="upload-button">
                  <template #icon><UploadOutlined /></template>
                  更换头像
                </a-button>
              </a-upload>
            </div>
          </div>
          <div class="user-name">{{ user.userName }}</div>
          <div class="user-email">{{ user.userEmail }}</div>
        </div>

        <!-- 用户统计信息 -->
        <div class="stats-section">
          <div class="stats-title">数据统计</div>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ publishedArticleCount }}</div>
              <div class="stat-label">发布文章</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ totalArticleViewCount }}</div>
              <div class="stat-label">总浏览量</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ problemsPassedCount }}</div>
              <div class="stat-label">通过题目</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ totalSubmissionsCount }}</div>
              <div class="stat-label">总提交数</div>
            </div>
          </div>
        </div>


        <!-- 操作按钮 -->
        <div class="action-buttons">
          <a-button type="primary" @click="editProfile" class="action-btn">
            <template #icon><EditOutlined /></template>
            编辑资料
          </a-button>
          <a-button type="default" @click="registerFace" class="action-btn face-register-btn">
            <template #icon><UserOutlined /></template>
            人脸注册
          </a-button>
          <a-button danger @click="logout" class="action-btn logout-btn">
            <template #icon><LogoutOutlined /></template>
            退出登录
          </a-button>
        </div>
      </a-card>

      <div class="profile-main-content">
        <a-tabs v-model:activeKey="activeTab" class="profile-tabs elegant-tabs">
          <a-tab-pane key="articles" tab="我发布的文章">
            <a-card class="tab-content-card elegant-card">
              <!-- 文章管理工具栏 -->
              <div class="article-toolbar">
                <div class="toolbar-left">
                  <a-input-search
                    v-model:value="articleSearchKeyword"
                    placeholder="搜索文章标题..."
                    style="width: 300px"
                    @search="handleArticleSearch"
                    @change="handleArticleSearch"
                    allow-clear
                  />
                  <a-select
                    v-model:value="articleSortBy"
                    placeholder="排序方式"
                    style="width: 150px; margin-left: 10px"
                    @change="handleArticleSort"
                  >
                    <a-select-option value="createTime">创建时间</a-select-option>
                    <a-select-option value="updateTime">更新时间</a-select-option>
                    <a-select-option value="viewCount">浏览量</a-select-option>
                    <a-select-option value="title">标题</a-select-option>
                  </a-select>
                  <a-select
                    v-model:value="articleSortOrder"
                    style="width: 100px; margin-left: 10px"
                    @change="handleArticleSort"
                  >
                    <a-select-option value="desc">降序</a-select-option>
                    <a-select-option value="asc">升序</a-select-option>
                  </a-select>
                </div>
                <div class="toolbar-right">
                  <a-button type="primary" @click="createNewArticle">
                    <template #icon><PlusOutlined /></template>
                    新建文章
                  </a-button>
                </div>
              </div>

              <a-spin :spinning="articlesLoading">
                <div v-if="filteredArticles.length > 0">
                  <a-list item-layout="vertical" size="large" :data-source="paginatedArticles" class="article-list">
                    <template #renderItem="{ item }">
                      <a-list-item key="item.articleId" class="article-list-item">
                        <template #actions>
                          <span @click="viewArticle(item.articleId)" class="action-item">
                            <EyeOutlined /> {{ item.viewCount }}
                          </span>
                          <span class="action-item">
                            <CalendarOutlined /> {{ formatDate(item.createTime) }}
                          </span>
                          <a-button type="link" @click="editArticle(item.articleId)" class="action-button primary-link">修改</a-button>
                          <a-button type="link" danger @click="confirmDeleteArticle(item.articleId)" class="action-button danger-link">删除</a-button>
                        </template>
                        <a-list-item-meta>
                          <template #title>
                            <a @click="viewArticle(item.articleId)" class="article-title">{{ item.title }}</a>
                          </template>
                          <template #description>
                            <div class="article-meta">
                              <a-tag :color="getEditorTypeColor(item.editorType)">{{ getEditorTypeName(item.editorType) }}</a-tag>
                            </div>
                          </template>
                        </a-list-item-meta>
                      </a-list-item>
                    </template>
                  </a-list>
                  <a-pagination
                    v-model:current="articlesPagination.current"
                    v-model:page-size="articlesPagination.pageSize"
                    :total="filteredArticles.length"
                    show-less-items
                    @change="onArticlesPageChange"
                    class="pagination-bottom"
                    :show-total="(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`"
                  />
                </div>
                <div v-else>
                  <a-empty description="您还没有发布任何文章" class="custom-empty-description">
                    <template #image>
                      <FileTextOutlined style="font-size: 64px; color: #d9d9d9;" />
                    </template>
                    <a-button type="primary" @click="createNewArticle">立即创建</a-button>
                  </a-empty>
                </div>
              </a-spin>
            </a-card>
          </a-tab-pane>

          <a-tab-pane key="submissions" tab="我的代码提交记录">
            <a-card class="tab-content-card elegant-card">
              <!-- 提交记录工具栏 -->
              <div class="submission-toolbar">
                <div class="toolbar-header">
                  <h3 class="toolbar-title">
                    <CodeOutlined class="title-icon" />
                    筛选与搜索
                  </h3>
                  <div class="toolbar-actions">
                    <a-button @click="refreshSubmissions" :loading="submissionsLoading" class="action-btn refresh-btn">
                      <template #icon><ReloadOutlined /></template>
                      刷新
                    </a-button>
                    <a-button @click="clearAllFilters" class="action-btn clear-btn">
                      <template #icon><ClearOutlined /></template>
                      清空
                    </a-button>
                  </div>
                </div>
                
                <div class="toolbar-content">
                  <div class="filters-row">
                    <div class="filter-item search-item">
                      <div class="filter-label">
                        <SearchOutlined class="label-icon" />
                        搜索题目
                      </div>
                      <a-input-search
                        v-model:value="submissionSearchKeyword"
                        placeholder="输入题目ID进行搜索..."
                        class="search-input"
                        @search="handleSubmissionSearch"
                        @change="handleSubmissionSearch"
                        allow-clear
                        size="large"
                      >
                        <template #prefix>
                          <SearchOutlined style="color: #bfbfbf" />
                        </template>
                      </a-input-search>
                    </div>
                    
                    <div class="filter-item">
                      <div class="filter-label">
                        <CheckCircleOutlined class="label-icon" />
                        状态筛选
                      </div>
                      <a-select
                        v-model:value="submissionStatusFilter"
                        placeholder="选择状态"
                        class="filter-select"
                        @change="handleSubmissionFilter"
                        allow-clear
                        size="large"
                      >
                        <a-select-option value="通过">
                          <CheckCircleOutlined style="color: #52c41a; margin-right: 8px;" />
                          通过
                        </a-select-option>
                        <a-select-option value="答案错误">
                          <CloseCircleOutlined style="color: #ff4d4f; margin-right: 8px;" />
                          答案错误
                        </a-select-option>
                        <a-select-option value="编译错误">
                          <ExclamationCircleOutlined style="color: #faad14; margin-right: 8px;" />
                          编译错误
                        </a-select-option>
                        <a-select-option value="时间超限">
                          <ClockCircleOutlined style="color: #1890ff; margin-right: 8px;" />
                          时间超限
                        </a-select-option>
                        <a-select-option value="内存超限">
                          <DatabaseOutlined style="color: #722ed1; margin-right: 8px;" />
                          内存超限
                        </a-select-option>
                        <a-select-option value="运行时错误">
                          <WarningOutlined style="color: #fa8c16; margin-right: 8px;" />
                          运行时错误
                        </a-select-option>
                      </a-select>
                    </div>
                    
                    <div class="filter-item">
                      <div class="filter-label">
                        <CodeOutlined class="label-icon" />
                        编程语言
                      </div>
                      <a-select
                        v-model:value="submissionLanguageFilter"
                        placeholder="选择语言"
                        class="filter-select"
                        @change="handleSubmissionFilter"
                        allow-clear
                        size="large"
                      >
                        <a-select-option value="java">
                          <span style="color: #f89820; margin-right: 8px;">☕</span> Java
                        </a-select-option>
                        <a-select-option value="cpp">
                          <span style="color: #00599c; margin-right: 8px;">⚡</span> C++
                        </a-select-option>
                        <a-select-option value="python">
                          <span style="color: #3776ab; margin-right: 8px;">🐍</span> Python
                        </a-select-option>
                        <a-select-option value="javascript">
                          <span style="color: #f7df1e; margin-right: 8px;">⚡</span> JavaScript
                        </a-select-option>
                      </a-select>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 提交统计概览 -->
              <div class="submission-stats">
                <div class="stat-card">
                  <div class="stat-value">{{ totalSubmissionsCount }}</div>
                  <div class="stat-label">总提交数</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ acceptedSubmissionsCount }}</div>
                  <div class="stat-label">通过数</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ acceptanceRate }}%</div>
                  <div class="stat-label">通过率</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ uniqueProblemsSolved }}</div>
                  <div class="stat-label">解决题目数</div>
                </div>
              </div>

              <a-spin :spinning="submissionsLoading">
                <a-empty v-if="!submissionsLoading && filteredSubmissions.length === 0" description="暂无提交记录" class="custom-empty-description">
                  <template #image>
                    <CodeOutlined style="font-size: 64px; color: #d9d9d9;" />
                  </template>
                  <a-button type="primary" @click="router.push('/problems')">去刷题</a-button>
                </a-empty>
                <a-table
                  v-else
                  :columns="submissionColumns"
                  :data-source="paginatedSubmissions"
                  :pagination="false" 
                  row-key="id"
                  bordered
                  class="submissions-table"
                  :scroll="{ x: 800 }"
                >
                  <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'status'">
                      <a-tag :color="getStatusColor(record.status)" class="status-tag">
                        <template #icon>
                          <CheckCircleOutlined v-if="record.status === '通过'" />
                          <CloseCircleOutlined v-else-if="record.status === '答案错误'" />
                          <ExclamationCircleOutlined v-else />
                        </template>
                        {{ record.status }}
                      </a-tag>
                    </template>
                    <template v-else-if="column.key === 'language'">
                      <a-tag :color="getLanguageColor(record.language)" class="language-tag">
                        {{ record.language.toUpperCase() }}
                      </a-tag>
                    </template>
                    <template v-else-if="column.key === 'passedCases'">
                      <div class="case-progress">
                        <span class="case-count">{{ record.passedCases }}/{{ record.totalCases }}</span>
                        <a-progress 
                          :percent="Math.round((record.passedCases / record.totalCases) * 100)" 
                          size="small" 
                          :show-info="false"
                          :stroke-color="record.passedCases === record.totalCases ? '#52c41a' : '#1890ff'"
                        />
                      </div>
                    </template>
                    <template v-else-if="column.key === 'executionTime'">
                      <span class="execution-time">{{ record.executionTime }}ms</span>
                    </template>
                    <template v-else-if="column.key === 'memoryUsed'">
                      <span class="memory-used">{{ record.memoryUsed }}MB</span>
                    </template>
                    <template v-else-if="column.key === 'submittedTime'">
                      <span class="time-text">{{ formatDateTime(record.submittedTime) }}</span>
                    </template>
                    <template v-else-if="column.key === 'action'">
                      <a-button type="link" @click="viewSubmissionDetail(record.id)" class="action-button primary-link">查看详情</a-button>
                    </template>
                  </template>
                </a-table>
                <a-pagination
                  v-model:current="submissionsPagination.current"
                  v-model:page-size="submissionsPagination.pageSize"
                  :total="filteredSubmissions.length"
                  show-less-items
                  @change="onSubmissionsPageChange"
                  class="pagination-bottom"
                  :show-total="(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`"
                />
              </a-spin>
            </a-card>
          </a-tab-pane>
        </a-tabs>
      </div>
    </div>

    <div v-else class="not-logged-in-message">
      <p>您还没有登录哦，请先登录查看个人资料。</p>
      <a-button type="primary" @click="router.replace('/login')" size="large">前往登录</a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, watch, computed, h } from 'vue';
import { useAuthStore } from '@/store/auth';
import { getUserPhoto, setUserPhoto } from '@/api/user';
import { getArticlesByUserId, deleteArticle } from '@/api/article';
import { getSubmissionsByUserId, type GetSubmissionsByUserIdRes } from '@/api/problems';
import { faceRegister } from '@/api/faceRecognition';
import type { AxiosResponse } from 'axios';

import { useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import { 
  UserOutlined, EyeOutlined, UploadOutlined, LogoutOutlined, ReloadOutlined,
  FileTextOutlined, EditOutlined, PlusOutlined, CalendarOutlined, CodeOutlined, 
  CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined,
  SearchOutlined, ClockCircleOutlined, DatabaseOutlined, WarningOutlined, ClearOutlined
} from '@ant-design/icons-vue';

// 文章接口定义
interface Article {
  articleId: number;
  userId: number;
  title: string;
  editorType: string;
  state: number;
  viewCount: number;
  author: {
    userId: number;
    userName: string;
    userEmail: string;
    userPhoto: string;
    isManager: number;
    state: number;
  };
  createTime?: string;
  updateTime?: string;
}

// 提交记录的类型
type SubmissionItem = GetSubmissionsByUserIdRes['data'][0];

const router = useRouter();
const auth = useAuthStore();
const user = auth.user;

const photoUrl = ref('');
const userArticles = ref<Article[]>([]);
const articlesLoading = ref(false);

const userSubmissions = ref<SubmissionItem[]>([]);
const submissionsLoading = ref(false);

const activeTab = ref('articles'); // Default active tab
const refreshing = ref(false);

// 统计数据
const publishedArticleCount = ref(0);
const totalArticleViewCount = ref(0);
const problemsPassedCount = ref(0); // This will be calculated in frontend
const totalSubmissionsCount = ref(0);
const acceptedSubmissionsCount = ref(0);
const uniqueProblemsSolved = ref(0);

// 文章搜索和筛选
const articleSearchKeyword = ref('');
const articleSortBy = ref('updateTime');
const articleSortOrder = ref('desc');

// 提交记录搜索和筛选
const submissionSearchKeyword = ref('');
const submissionStatusFilter = ref('');
const submissionLanguageFilter = ref('');

// 文章分页配置
const articlesPagination = reactive({
  current: 1,
  pageSize: 10, // 每页10条
  total: 0,
});

// 提交记录分页配置
const submissionsPagination = reactive({
  current: 1,
  pageSize: 10, // 每页10条
  total: 0,
});

// 计算属性：过滤后的文章数据
const filteredArticles = computed(() => {
  let filtered = userArticles.value;
  
  // 搜索过滤
  if (articleSearchKeyword.value) {
    filtered = filtered.filter(article => 
      article.title.toLowerCase().includes(articleSearchKeyword.value.toLowerCase())
    );
  }
  
  // 排序
  filtered.sort((a, b) => {
    let aValue, bValue;
    
    switch (articleSortBy.value) {
      case 'createTime':
        aValue = new Date(a.createTime || 0).getTime();
        bValue = new Date(b.createTime || 0).getTime();
        break;
      case 'updateTime':
        aValue = new Date(a.updateTime || 0).getTime();
        bValue = new Date(b.updateTime || 0).getTime();
        break;
      case 'viewCount':
        aValue = a.viewCount;
        bValue = b.viewCount;
        break;
      case 'title':
        aValue = a.title;
        bValue = b.title;
        break;
      default:
        return 0;
    }
    
    if (articleSortOrder.value === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
  
  return filtered;
});

// 计算属性：当前页的文章数据
const paginatedArticles = computed(() => {
  const start = (articlesPagination.current - 1) * articlesPagination.pageSize;
  const end = start + articlesPagination.pageSize;
  return filteredArticles.value.slice(start, end);
});

// 计算属性：过滤后的提交记录数据
const filteredSubmissions = computed(() => {
  let filtered = userSubmissions.value;
  
  // 搜索过滤
  if (submissionSearchKeyword.value) {
    filtered = filtered.filter(submission => 
      submission.problemId.toString().includes(submissionSearchKeyword.value)
    );
  }
  
  // 状态过滤
  if (submissionStatusFilter.value) {
    filtered = filtered.filter(submission => 
      submission.status === submissionStatusFilter.value
    );
  }
  
  // 语言过滤
  if (submissionLanguageFilter.value) {
    filtered = filtered.filter(submission => 
      submission.language === submissionLanguageFilter.value
    );
  }
  
  return filtered;
});

// 计算属性：当前页的提交记录数据
const paginatedSubmissions = computed(() => {
  const start = (submissionsPagination.current - 1) * submissionsPagination.pageSize;
  const end = start + submissionsPagination.pageSize;
  return filteredSubmissions.value.slice(start, end);
});

// 计算属性：通过率
const acceptanceRate = computed(() => {
  if (totalSubmissionsCount.value === 0) return 0;
  return Math.round((acceptedSubmissionsCount.value / totalSubmissionsCount.value) * 100);
});

// 文章分页改变回调
const onArticlesPageChange = (page: number, pageSize: number) => {
  articlesPagination.current = page;
  articlesPagination.pageSize = pageSize;
};

// 提交记录分页改变回调
const onSubmissionsPageChange = (page: number, pageSize: number) => {
  submissionsPagination.current = page;
  submissionsPagination.pageSize = pageSize;
};

// 表格列定义 for submissions
const submissionColumns = [
  {
    title: '提交ID',
    dataIndex: 'id',
    key: 'id',
    width: 80,
  },
  {
    title: '题目ID',
    dataIndex: 'problemId',
    key: 'problemId',
    width: 80,
  },
  {
    title: '语言',
    dataIndex: 'language',
    key: 'language',
    width: 100,
  },
  {
    title: '评测状态',
    dataIndex: 'status',
    key: 'status',
    width: 120,
  },
  {
    title: '通过数/总数',
    dataIndex: 'passedCases',
    key: 'passedCases',
    width: 150,
  },
  {
    title: '执行时间',
    dataIndex: 'executionTime',
    key: 'executionTime',
    width: 100,
  },
  {
    title: '内存使用',
    dataIndex: 'memoryUsed',
    key: 'memoryUsed',
    width: 100,
  },
  {
    title: '提交时间',
    dataIndex: 'submittedTime',
    key: 'submittedTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
  },
];

onMounted(() => {
  if (user) {
    fetchPhoto();
    fetchUserArticles(user.userId);
    fetchUserSubmissions(user.userId);
  }
});

// 监听 userSubmissions 的变化，一旦数据加载完成或更新，就重新计算统计数据
watch(userSubmissions, (newSubmissions) => {
  if (newSubmissions.length > 0) {
    // 筛选出状态为 '通过' 的提交，与后端数据保持一致
    const acceptedSubmissions = newSubmissions.filter(sub => sub.status === '通过');
    // 从这些通过的提交中，提取所有唯一的 problemId
    const uniqueProblemIds = new Set(acceptedSubmissions.map(sub => sub.problemId));
    
    // 更新统计数据
    totalSubmissionsCount.value = newSubmissions.length;
    acceptedSubmissionsCount.value = acceptedSubmissions.length;
    problemsPassedCount.value = uniqueProblemIds.size;
    uniqueProblemsSolved.value = uniqueProblemIds.size;
  } else {
    totalSubmissionsCount.value = 0;
    acceptedSubmissionsCount.value = 0;
    problemsPassedCount.value = 0;
    uniqueProblemsSolved.value = 0;
  }
}, { immediate: true }); // immediate: true 确保在组件挂载时如果 userSubmissions 已有数据会立即计算一次

async function fetchPhoto() {
  if (!user) return;
  try {
    const res = await getUserPhoto(user.userName);
    if (res.data instanceof Blob) {
      const url = URL.createObjectURL(res.data);
      photoUrl.value = url;
    } else {
      photoUrl.value = 'https://via.placeholder.com/100/f0f2f5/999999?text=Avatar'; // 更优雅的占位图
    }
  } catch (e) {
    console.error('获取头像失败:', e);
    photoUrl.value = 'https://via.placeholder.com/100/f0f2f5/999999?text=Avatar'; // 优雅的占位图
    message.error('获取头像失败');
  }
}

// 获取用户发布的文章 (Updated to calculate counts and total for pagination)
async function fetchUserArticles(userId: number) {
  articlesLoading.value = true;
  try {
    const res = await getArticlesByUserId(userId);
    if (res.data.code === 200 && res.data.data) {
      const rawArticles = res.data.data;
      const filteredArticles = rawArticles.filter(function (article) {
        return article.state !== 1; // Assuming state 1 means draft or hidden
      });
      userArticles.value = filteredArticles;
      articlesPagination.total = userArticles.value.length; // 更新分页总数

      // Calculate new statistics
      publishedArticleCount.value = filteredArticles.length;
      totalArticleViewCount.value = filteredArticles.reduce((sum, article) => sum + article.viewCount, 0);

      message.success('文章列表加载成功！');
    } else {
      userArticles.value = [];
      articlesPagination.total = 0;
      publishedArticleCount.value = 0;
      totalArticleViewCount.value = 0;
      message.error(res.data.message || '获取文章列表失败！');
    }
  } catch (error) {
    console.error('获取文章列表失败:', error);
    userArticles.value = [];
    articlesPagination.total = 0;
    publishedArticleCount.value = 0;
    totalArticleViewCount.value = 0;
    message.error('网络错误，无法获取文章列表！');
  } finally {
    articlesLoading.value = false;
  }
}

// 获取用户的提交记录 (更新 total for pagination)
async function fetchUserSubmissions(userId: number) {
  submissionsLoading.value = true;
  try {
    const res: AxiosResponse<GetSubmissionsByUserIdRes> = await getSubmissionsByUserId(userId);
    if (res.data && res.data.code === 200) {
      userSubmissions.value = res.data.data; 
      submissionsPagination.total = userSubmissions.value.length; // 更新分页总数
    } else {
      message.error(res.data.message || '获取提交记录失败');
      userSubmissions.value = [];
      submissionsPagination.total = 0;
    }
  } catch (e: any) {
    console.error('获取提交记录失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
    userSubmissions.value = [];
    submissionsPagination.total = 0;
  } finally {
    submissionsLoading.value = false;
  }
}

// 刷新提交记录
const refreshSubmissions = () => {
  if (user) {
    submissionsPagination.current = 1; 
    fetchUserSubmissions(user.userId);
  } else {
    message.warn('请先登录以刷新提交记录。');
  }
};

// 根据评测状态获取颜色
const getStatusColor = (status: string) => {
  switch (status) {
    case '通过': return 'green';
    case 'Accepted': return 'green'; 
    case 'Wrong Answer': return 'red';
    case 'Time Limit Exceeded': return 'orange';
    case 'Memory Limit Exceeded': return 'blue';
    case 'Compile Error': return 'purple';
    case 'Runtime Error': return 'magenta';
    case 'Pending': return 'gray';
    case 'Judging': return 'cyan';
    case '答案错误': return 'red'; 
    case '编译错误': return 'purple'; 
    default: return 'default';
  }
};

// 格式化时间函数
const formatDateTime = (timeObj: Record<string, unknown>): string => {
  if (Array.isArray(timeObj) && timeObj.length >= 6) {
    const [year, month, day, hour, minute, second] = timeObj as number[];
    // Month is 0-indexed in JavaScript Date object
    const date = new Date(year, month - 1, day, hour, minute, second); 
    return date.toLocaleString();
  }
  try {
    const date = new Date(timeObj as any);
    if (!isNaN(date.getTime())) {
      return date.toLocaleString();
    }
  } catch (e) {
    // ignore
  }
  return 'N/A';
};

function logout() {
  auth.clearUser();
  message.success('已退出登录');
  router.replace('/login');
}

async function beforeUpload(file: File) {
  // 限制文件大小在 2MB 以内
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.error('图片大小不能超过 2MB！');
    return false;
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    message.error('只允许上传 JPG/PNG/GIF 格式的图片');
    return false;
  }
  
  if (!user) {
    message.error('未登录');
    return false;
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await setUserPhoto(user.userId, formData);
    if (res.data.code === 200) {
      message.success('头像更新成功');
      fetchPhoto();
    } else {
      message.error(res.data.message || '头像更新失败');
    }
  } catch (e: any) {
    message.error(`上传失败: ${e.message || '未知错误'}`);
    console.error('上传头像失败:', e);
  }

  return false; // Prevent default upload behavior
}

const viewArticle = (articleId: number) => {
  router.push(`/article/${articleId}`);
};

const editArticle = (articleId: number) => {
  router.push(`/article/edit/${articleId}`);
};

const confirmDeleteArticle = (articleId: number) => {
  Modal.confirm({
    title: '确认删除',
    content: '您确定要删除这篇文章吗？删除后将无法恢复！',
    okText: '确认',
    cancelText: '取消',
    onOk: () => {
      handleDeleteArticle(articleId);
    },
    onCancel() {
      message.info('已取消删除操作');
    },
  });
};

const handleDeleteArticle = async (articleId: number) => {
  if (!user || user.userId === undefined || user.userId === null) {
    message.error('用户未登录，无法执行删除操作。');
    return;
  }

  try {
    const res = await deleteArticle(user.userId, articleId);
    if (res.data.code === 200) {
      message.success('文章删除成功！');
      fetchUserArticles(user!.userId); // Re-fetch articles to update counts and pagination
    } else {
      message.error(res.data.message || '文章删除失败，请稍后再试。');
    }
  } catch (error: any) {
    console.error('删除文章失败:', error);
    let errorMessage = '网络错误或服务器异常，删除失败！';
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage = `删除失败: ${error.response.data.message}`;
    } else if (error.message) {
      errorMessage = `删除失败: ${error.message}`;
    }
    message.error(errorMessage);
  }
};

const viewSubmissionDetail = (submissionId: number) => {
  router.push({
    name: 'SubmissionDetail',
    params: { id: submissionId },
  });
};

// 刷新所有数据
const refreshAllData = async () => {
  if (!user) return;
  refreshing.value = true;
  try {
    await Promise.all([
      fetchPhoto(),
      fetchUserArticles(user.userId),
      fetchUserSubmissions(user.userId)
    ]);
    message.success('数据刷新成功！');
  } catch (error) {
    message.error('数据刷新失败，请稍后再试');
  } finally {
    refreshing.value = false;
  }
};

// 文章搜索处理
const handleArticleSearch = () => {
  articlesPagination.current = 1;
};

// 文章排序处理
const handleArticleSort = () => {
  articlesPagination.current = 1;
};

// 提交记录搜索处理
const handleSubmissionSearch = () => {
  submissionsPagination.current = 1;
};

// 提交记录筛选处理
const handleSubmissionFilter = () => {
  submissionsPagination.current = 1;
};

// 清空所有筛选条件
const clearAllFilters = () => {
  submissionSearchKeyword.value = '';
  submissionStatusFilter.value = '';
  submissionLanguageFilter.value = '';
  submissionsPagination.current = 1;
  message.success('已清空所有筛选条件');
};

// 创建新文章
const createNewArticle = () => {
  router.push('/article/publish');
};

// 编辑用户资料
const editProfile = () => {
  message.info('编辑资料功能开发中...');
};

// 人脸注册功能
const registerFace = () => {
  if (!user) {
    message.error('请先登录');
    return;
  }
  
  // 创建人脸注册模态框
  Modal.confirm({
    title: '人脸注册',
    content: '请确保摄像头权限已开启，点击确定后将开始人脸注册流程',
    okText: '开始注册',
    cancelText: '取消',
    onOk: () => {
      startFaceRegistration();
    },
    onCancel() {
      message.info('已取消人脸注册');
    },
  });
};

// 开始人脸注册流程
const startFaceRegistration = async () => {
  try {
    // 检查浏览器是否支持摄像头
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      message.error('您的浏览器不支持摄像头功能');
      return;
    }

    // 请求摄像头权限
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { 
        width: 640, 
        height: 480,
        facingMode: 'user' // 前置摄像头
      } 
    });

    // 创建视频元素
    const video = document.createElement('video');
    video.srcObject = stream;
    video.play();

    // 创建模态框显示摄像头画面
    const modal = Modal.confirm({
      title: '人脸注册 - 请将面部对准摄像头',
      content: h('div', [
        h('video', {
          ref: 'faceVideo',
          style: {
            width: '100%',
            maxWidth: '400px',
            height: 'auto',
            borderRadius: '8px',
            margin: '10px 0'
          }
        }),
        h('p', { style: { textAlign: 'center', color: '#666' } }, '请确保光线充足，面部清晰可见')
      ]),
      okText: '拍照注册',
      cancelText: '取消',
      onOk: async () => {
        try {
          // 拍照
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) {
            throw new Error('无法获取画布上下文');
          }

          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          const imageData = canvas.toDataURL('image/jpeg', 0.8);
          const base64Data = imageData.split(',')[1];

          // 调用人脸注册API
          const response = await faceRegister(base64Data, user.userName);
          
          if (response.data.success) {
            message.success('人脸注册成功！');
          } else {
            message.error(response.data.message || '人脸注册失败');
          }
        } catch (error: any) {
          console.error('人脸注册失败:', error);
          message.error('人脸注册失败: ' + (error.message || '未知错误'));
        } finally {
          // 停止摄像头
          stream.getTracks().forEach(track => track.stop());
        }
      },
      onCancel() {
        // 停止摄像头
        stream.getTracks().forEach(track => track.stop());
        message.info('已取消人脸注册');
      },
    });

    // 将视频元素添加到模态框
    setTimeout(() => {
      const videoElement = document.querySelector('video') as HTMLVideoElement;
      if (videoElement) {
        videoElement.srcObject = stream;
        videoElement.play();
      }
    }, 100);

  } catch (error: any) {
    console.error('获取摄像头失败:', error);
    if (error.name === 'NotAllowedError') {
      message.error('摄像头权限被拒绝，请在浏览器设置中允许摄像头访问');
    } else if (error.name === 'NotFoundError') {
      message.error('未找到摄像头设备');
    } else {
      message.error('无法访问摄像头: ' + error.message);
    }
  }
};

// 格式化日期
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '未知';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch {
    return '未知';
  }
};

// 获取编辑器类型颜色
const getEditorTypeColor = (type: string) => {
  switch (type) {
    case 'markdown': return 'blue';
    case 'rich_text': return 'green';
    default: return 'default';
  }
};

// 获取编辑器类型名称
const getEditorTypeName = (type: string) => {
  switch (type) {
    case 'markdown': return 'Markdown';
    case 'rich_text': return '富文本';
    default: return type;
  }
};

// 获取编程语言颜色
const getLanguageColor = (language: string) => {
  switch (language.toLowerCase()) {
    case 'java': return 'red';
    case 'cpp': return 'blue';
    case 'python': return 'green';
    case 'javascript': return 'orange';
    default: return 'default';
  }
};
</script>

<style scoped>
/* 整体布局和容器 */
.profile-container {
  max-width: 1400px; /* 增加最大宽度以适应双列布局 */
  margin: 20px auto;
  padding: 20px; /* 调整内边距 */
  background: #f0f2f5; /* 浅灰色背景，更柔和 */
  border-radius: 16px; /* 更圆润的边角 */
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1); /* 更明显的阴影效果 */
  min-height: calc(100vh - 100px);
}

/* 页面头部 */
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 0 10px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 页面标题 */
.page-title {
  font-size: 32px; /* 稍微放大标题 */
  font-weight: 700;
  margin-bottom: 30px; /* 增加底部间距 */
  color: #2c3e50; /* 深色字体，更显沉稳 */
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px; /* 标题与图标的间距 */
}

.title-icon {
  font-size: 30px; /* 图标大小 */
  color: #1890ff; /* Ant Design 主题蓝 */
}

/* New: Two-column layout wrapper */
.profile-content-wrapper {
  display: grid;
  grid-template-columns: 280px 1fr; /* Fixed width for sidebar, rest for main content */
  gap: 25px; /* Spacing between columns */
  align-items: start; /* Align items to the start of the grid area */
}

/* Left Sidebar */
.profile-sidebar {
  padding: 20px;
  /* Removed fixed width here as it's handled by grid-template-columns */
}

.sidebar-avatar-area {
  display: flex;
  flex-direction: column; /* Stack avatar and button vertically */
  align-items: center; /* Center them horizontally */
  gap: 15px; /* Space between avatar and button */
  margin-bottom: 25px; /* Space below this area */
}

.avatar-container {
  position: relative;
  display: inline-block;
}

.avatar-overlay {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.user-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-top: 10px;
}

.user-email {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.user-avatar {
  width: 120px; /* 放大头像 */
  height: 120px;
  border-radius: 50%;
  border: 3px solid #e0e0e0; /* 更明显的边框 */
  object-fit: cover;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15); /* 更强的头像阴影 */
  transition: transform 0.3s ease; /* 悬停效果 */
}
.user-avatar:hover {
  transform: scale(1.05); /* 悬停放大 */
}

.upload-btn-wrapper .upload-button {
  width: 100%; /* Make button full width of its container */
  height: 40px; /* 按钮高度 */
  padding: 0 20px;
  border-radius: 8px; /* 更圆润的按钮 */
  font-size: 15px;
  background-color: #1890ff;
  border-color: #1890ff;
}
.upload-btn-wrapper .upload-button:hover {
  background-color: #40a9ff;
  border-color: #40a9ff;
}

/* Compact descriptions for sidebar */
.compact-descriptions :deep(.ant-descriptions-item-label) {
  font-weight: 600;
  color: #555;
  padding-bottom: 0; /* Reduce bottom padding for a more compact look */
}
.compact-descriptions :deep(.ant-descriptions-item-content) {
  font-size: 15px; /* Slightly smaller font size for compactness */
  color: #333;
  line-height: 1.4;
}
.compact-descriptions :deep(.ant-descriptions-row) {
  margin-bottom: 5px; /* Reduce row margin even further */
}

/* 统计信息区域 */
.stats-section {
  margin: 20px 0;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stats-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 15px;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.stat-item {
  text-align: center;
  padding: 10px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}


/* 操作按钮区域 */
.action-buttons {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.action-btn {
  width: 100%;
  height: 40px;
  font-size: 14px;
  border-radius: 6px;
}

.logout-btn {
  background-color: #ff4d4f;
  border-color: #ff4d4f;
  color: white;
}

.logout-btn:hover {
  background-color: #ff7875;
  border-color: #ff7875;
  box-shadow: 0 4px 10px rgba(255, 77, 79, 0.3);
}

.face-register-btn {
  background-color: #52c41a;
  border-color: #52c41a;
  color: white;
}

.face-register-btn:hover {
  background-color: #73d13d;
  border-color: #73d13d;
  box-shadow: 0 4px 10px rgba(82, 196, 26, 0.3);
}

/* General card styling (elegant-card remains mostly the same) */
.elegant-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.07);
  transition: all 0.3s ease;
}
.elegant-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 25px rgba(0, 0, 0, 0.1);
}

/* Card header (remains mostly the same) */
.card-header {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 15px;
}
.header-icon {
  font-size: 22px;
  color: #1890ff;
}


/* Ant Design Tabs (remain mostly the same, ensuring they fill the main content area) */
.profile-tabs.elegant-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 0;
  background: #f9f9f9;
  border-radius: 12px 12px 0 0;
  border: 1px solid #e0e0e0;
  border-bottom: none;
}
.profile-tabs.elegant-tabs :deep(.ant-tabs-tab) {
  font-size: 16px;
  padding: 14px 28px;
  margin: 0;
  transition: background-color 0.3s ease, color 0.3s ease;
}
.profile-tabs.elegant-tabs :deep(.ant-tabs-tab-active) {
  font-weight: 600;
  color: #1890ff;
  background-color: #ffffff;
  border-bottom: 3px solid #1890ff;
  border-radius: 12px 12px 0 0;
}
.profile-tabs.elegant-tabs :deep(.ant-tabs-tab:not(.ant-tabs-tab-active):hover) {
  color: #1890ff;
  background-color: #f0f2f5;
}

.profile-tabs.elegant-tabs :deep(.ant-tabs-content-holder) {
  border: 1px solid #e0e0e0;
  border-top: none;
  border-radius: 0 0 12px 12px;
  padding: 24px;
  background-color: #fff;
  min-height: 400px;
}

/* 文章工具栏 */
.article-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 提交记录工具栏 */
.submission-toolbar {
  margin-bottom: 24px;
  padding: 24px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e8e8e8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.toolbar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f0f0;
}

.toolbar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.title-icon {
  color: #1890ff;
  font-size: 20px;
}

.toolbar-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.3s ease;
}

.refresh-btn {
  background: #1890ff;
  border-color: #1890ff;
  color: white;
}

.refresh-btn:hover {
  background: #40a9ff;
  border-color: #40a9ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.clear-btn {
  background: #f5f5f5;
  border-color: #d9d9d9;
  color: #666;
}

.clear-btn:hover {
  background: #ff4d4f;
  border-color: #ff4d4f;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
}

.toolbar-content {
  width: 100%;
}

.filters-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 20px;
  align-items: end;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-item {
  /* 搜索框占更多空间 */
}

.filter-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.label-icon {
  color: #1890ff;
  font-size: 16px;
}

.search-input {
  width: 100%;
  height: 44px;
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1);
}

.filter-select {
  width: 100%;
  height: 44px;
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
}

.filter-select:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1);
}

/* 提交统计概览 */
.submission-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-card {
  text-align: center;
  padding: 15px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.stat-card .stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 5px;
}

.stat-card .stat-label {
  font-size: 14px;
  color: #666;
}

/* Article list styles (remain mostly the same) */
.article-list {
  margin-top: 0;
}
.article-list-item {
  padding: 18px 0;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.article-list-item:last-child {
  border-bottom: none;
}
.article-list-item .ant-list-item-meta {
  flex-grow: 1;
  margin-bottom: 0;
}
.article-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  transition: color 0.3s ease;
  cursor: pointer;
}
.article-title:hover {
  color: #1890ff;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 5px;
}

.action-item {
  font-size: 14px;
  color: #888;
  margin-right: 15px;
}
.action-button {
  font-size: 14px;
  padding: 0 8px;
}
.primary-link {
  color: #1890ff;
}
.primary-link:hover {
  color: #40a9ff;
}
.danger-link {
  color: #ff4d4f;
}
.danger-link:hover {
  color: #ff7875;
}

/* Empty state (remains the same) */
.custom-empty-description :deep(.ant-empty-description) {
  color: #777;
  font-size: 16px;
}
.custom-empty-description {
  padding: 40px 0;
}

/* Submission table (remains mostly the same) */
.submissions-table {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
}

.submissions-table :deep(.ant-table-thead > tr > th) {
  background-color: #f9f9f9;
  font-weight: 600;
  color: #444;
  padding: 12px 16px;
}

.submissions-table :deep(.ant-table-tbody > tr > td) {
  padding: 12px 16px;
  font-size: 14px;
}

.status-tag {
  font-size: 13px;
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: 500;
}
.language-text {
  font-weight: bold;
  color: #555;
}
.case-count {
  font-weight: 600;
  color: #333;
}
.time-text {
  color: #888;
  font-size: 13px;
}

/* 提交记录表格样式 */
.case-progress {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.case-count {
  font-weight: 600;
  color: #333;
  font-size: 13px;
}

.execution-time {
  font-weight: 500;
  color: #52c41a;
  font-size: 13px;
}

.memory-used {
  font-weight: 500;
  color: #1890ff;
  font-size: 13px;
}

.language-tag {
  font-size: 12px;
  font-weight: 500;
}


.pagination-bottom {
  margin-top: 25px;
  text-align: right;
  padding-right: 5px;
}

.not-logged-in-message {
  text-align: center;
  margin-top: 80px;
  padding: 30px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}
.not-logged-in-message p {
  font-size: 18px;
  color: #666;
  margin-bottom: 25px;
}
.not-logged-in-message .ant-btn {
  height: 45px;
  font-size: 18px;
  padding: 0 30px;
  border-radius: 8px;
}

/* Responsive adjustments */
@media (max-width: 1200px) {
  .profile-container {
    margin: 10px;
    padding: 15px;
  }
  
  .submission-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 992px) {
  .profile-content-wrapper {
    grid-template-columns: 1fr; /* Stack columns on smaller screens */
  }
  .profile-sidebar {
    width: 100%; /* Full width on smaller screens */
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  
  .submission-stats {
    grid-template-columns: 1fr;
  }
  
  .article-toolbar,
  .submission-toolbar {
    padding: 20px;
  }
  
  .toolbar-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .toolbar-actions {
    width: 100%;
    justify-content: center;
  }
  
  .filters-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .submissions-table {
    font-size: 12px;
  }
  
  .submissions-table :deep(.ant-table-thead > tr > th),
  .submissions-table :deep(.ant-table-tbody > tr > td) {
    padding: 8px 4px;
  }
}
</style>