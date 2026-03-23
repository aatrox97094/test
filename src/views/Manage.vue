<template>
  <div class="page-layout">
    <aside class="sidebar">
      <div class="admin-panel">
        <span class="admin-icon">👑</span>
        <div class="admin-title">Admin Console</div>
      </div>
      <nav class="admin-menu">
        <ul>
          <li :class="{ active: activeKey[0] === 'articles' }">
            <a href="javascript:;" @click="activeKey = ['articles']">
              <ReadOutlined /> 文章管理
            </a>
          </li>
          <li :class="{ active: activeKey[0] === 'problems' }">
            <a href="javascript:;" @click="activeKey = ['problems']">
              <CodeOutlined /> 题目管理
            </a>
          </li>
        </ul>
      </nav>
    </aside>

    <div class="main-content">
      <a-spin :spinning="loading">
        <div v-if="activeKey[0] === 'articles'">
          <a-card class="content-card">
            <template #title>
              <div class="card-title">
                <ReadOutlined style="margin-right: 8px;" />
                文章列表
              </div>
            </template>
            <template #extra>
              <a-space>
                <a-input-search
                  v-model:value="searchKeywordArticle"
                  placeholder="搜索文章标题"
                  style="width: 200px"
                  @search="handleArticleSearch"
                  allow-clear
                />
                <a-select v-model:value="searchTypeArticle" style="width: 120px">
                  <a-select-option value="title">按标题</a-select-option>
                  <a-select-option value="content">按内容</a-select-option>
                  <a-select-option value="author">按作者</a-select-option>
                </a-select>
                <a-button type="primary" @click="refreshArticles">刷新列表</a-button>
              </a-space>
            </template>
            
            <a-table
              :columns="articleColumns"
              :data-source="articleList"
              :pagination="false"
              :loading="articlesLoading"
              row-key="articleId"
              bordered
              class="data-table"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'title'">
                  <a @click="viewArticle(record.articleId)">{{ record.title }}</a>
                </template>
                <template v-else-if="column.key === 'author'">
                  <span>{{ record.author ? record.author.userName : 'N/A' }}</span>
                </template>
                <template v-else-if="column.key === 'editorType'">
                  <a-tag :color="record.editorType === 'markdown' ? 'blue' : 'green'">{{ record.editorType === 'markdown' ? 'Markdown' : '富文本' }}</a-tag>
                </template>
                <template v-else-if="column.key === 'state'">
                  <a-tag :color="record.state === 0 ? 'processing' : 'error'">{{ record.state === 0 ? '正常' : '已删除' }}</a-tag>
                </template>
                <template v-else-if="column.key === 'viewCount'">
                  <EyeOutlined /> {{ record.viewCount }}
                </template>
                <template v-else-if="column.key === 'action'">
                  <a-space>
                    <a-button type="link" @click="editArticle(record.articleId)">修改</a-button>
                    <a-popconfirm
                      title="确定要删除这篇文章吗？删除后将无法恢复！"
                      ok-text="确定"
                      cancel-text="取消"
                      @confirm="confirmDeleteArticle(record.articleId, record.userId)"
                    >
                      <a-button type="link" danger>删除</a-button>
                    </a-popconfirm>
                  </a-space>
                </template>
              </template>
              <template #emptyText>
                <a-empty :description="searchKeywordArticle ? '没有找到匹配的文章' : '暂无文章'" />
              </template>
            </a-table>

            <a-pagination
              v-if="articlesPagination.total > 0 && !isSearchingArticle"
              v-model:current="articlesPagination.current"
              v-model:page-size="articlesPagination.pageSize"
              :total="articlesPagination.total"
              show-less-items
              show-size-changer
              @change="onArticlesPageChange"
              @showSizeChange="onArticlesPageChange"
              class="pagination-bottom"
            />
          </a-card>
        </div>
        
        <div v-if="activeKey[0] === 'problems'">
          <a-card class="content-card">
            <template #title>
              <div class="card-title">
                <CodeOutlined style="margin-right: 8px;" />
                题目列表
              </div>
            </template>
            <template #extra>
              <a-space>
                <a-input-search
                  v-model:value="searchKeywordProblem"
                  placeholder="搜索题目标题"
                  style="width: 200px"
                  @search="handleProblemSearch"
                  allow-clear
                />
                <a-button type="primary" @click="goToCreateProblem">新增题目</a-button>
                <a-button @click="refreshProblems">刷新列表</a-button>
              </a-space>
            </template>

            <a-table
              :columns="problemColumns"
              :data-source="problemList"
              :pagination="false"
              :loading="problemsLoading"
              row-key="id"
              bordered
              class="data-table"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'title'">
                  <a @click="viewProblem(record.id)">{{ record.title }}</a>
                </template>
                <template v-else-if="column.key === 'difficulty'">
                  <a-tag :color="getDifficultyColor(record.difficulty)">{{ record.difficulty }}</a-tag>
                </template>
                <template v-else-if="column.key === 'language'">
                  <span>{{ record.language.toUpperCase() }}</span>
                </template>
                <template v-else-if="column.key === 'action'">
                  <a-space>
                    <a-button type="link" @click="goToEditProblem(record.id)">修改</a-button>
                    <a-button type="link" @click="showManageTestCasesModal(record)">管理测试用例</a-button>
                  </a-space>
                </template>
              </template>
              <template #emptyText>
                <a-empty :description="searchKeywordProblem ? '没有找到匹配的题目' : '暂无题目'" />
              </template>
            </a-table>
            
            <a-pagination
              v-if="problemsPagination.total > 0 || searchKeywordProblem"
              v-model:current="problemsPagination.current"
              v-model:page-size="problemsPagination.pageSize"
              :total="problemsPagination.total"
              show-less-items
              show-size-changer
              @change="onProblemsPageChange"
              @showSizeChange="onProblemsPageChange"
              class="pagination-bottom"
            />
          </a-card>
        </div>
      </a-spin>
    </div>

    <a-modal
      v-model:open="isTestCaseModalVisible"
      :title="`管理题目 ${currentProblemTitle} 的测试用例`"
      @ok="handleTestCaseModalOk"
      @cancel="handleTestCaseModalCancel"
      :confirm-loading="testCaseModalLoading"
      width="90%"
      wrap-class-name="full-modal"
      :footer="null"
    >
      <a-spin :spinning="testCasesLoading">
        <div class="testcase-modal-content">
          <h4>现有测试用例</h4>
          <a-table
            :columns="testCaseColumns"
            :data-source="testCaseList"
            row-key="id"
            :pagination="false"
            bordered
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'inputData'">
                <pre class="code-block">{{ record.inputData }}</pre>
              </template>
              <template v-else-if="column.key === 'expectedOutput'">
                <pre class="code-block">{{ record.expectedOutput }}</pre>
              </template>
              <template v-else-if="column.key === 'isSample'">
                <a-tag :color="record.isSample === 1 ? 'blue' : 'default'">
                  {{ record.isSample === 1 ? '样例' : '非样例' }}
                </a-tag>
              </template>
              <template v-else-if="column.key === 'action'">
                <a-popconfirm
                  title="确定要删除这个测试用例吗？"
                  ok-text="是"
                  cancel-text="否"
                  @confirm="confirmDeleteTestCase(record.id)"
                >
                  <a-button type="link" danger size="small">删除</a-button>
                </a-popconfirm>
              </template>
            </template>
            <template #emptyText>
              <a-empty description="暂无测试用例" />
            </template>
          </a-table>

          <a-divider />

          <h4>添加新测试用例</h4>
          <a-form
            ref="testCaseFormRef"
            :model="testCaseFormState"
            layout="vertical"
            @finish="addTestCase"
          >
            <a-form-item label="输入数据" name="inputData" :rules="[{ required: true, message: '请输入输入数据!' }]">
              <a-textarea v-model:value="testCaseFormState.inputData" :rows="4" placeholder="例如: 1 2\n3 4" />
            </a-form-item>
            <a-form-item label="期望输出" name="expectedOutput" :rules="[{ required: true, message: '请输入期望输出!' }]">
              <a-textarea v-model:value="testCaseFormState.expectedOutput" :rows="4" placeholder="例如: 7" />
            </a-form-item>
            <a-form-item name="isSampleBoolean" label="是否为样例测试用例">
              <a-switch v-model:checked="testCaseFormState.isSampleBoolean" />
            </a-form-item>
            <a-form-item>
              <a-button type="primary" html-type="submit" :loading="testCaseAddLoading">
                添加测试用例
              </a-button>
            </a-form-item>
          </a-form>
        </div>
      </a-spin>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';

// API imports... (请确保这些路径和导出的函数是正确的)
import {
  getArticleList,
  searchArticles,
  deleteArticle,
} from '@/api/article';
import type { GetArticleListRes, SearchArticlesRes } from '@/api/article'; // 根据你的实际API返回类型进行调整

import {
  getProblemsByPage,
  getProblemsByTitle,
  getTestCasesByProblemId,
  createTestCase,
} from '@/api/problems';
import type {
  GetProblemsByPageRes,
  GetProblemsByTitleRes,
  GetTestCasesByProblemIdRes,
  CreateTestCaseParams,
} from '@/api/problems';

import { useAuthStore } from '@/store/auth';
import { ReadOutlined, CodeOutlined, EyeOutlined } from '@ant-design/icons-vue';
import type { AxiosResponse } from 'axios';

// --- 类型定义 ---
interface Article {
  articleId: number;
  userId: number;
  title: string;
  editorType: string;
  state: number;
  viewCount: number;
  author: { userName: string; }; // Ensure author object is always present with userName
  summary?: string;
  tags?: { tagId: number; tagName: string; }[];
  coverImage?: string;
}
interface Problem {
  id: number;
  title: string;
  difficulty: string;
  category: string;
  language: string;
}
interface TestCase {
  id: number;
  problemId: number;
  inputData: string;
  expectedOutput: string;
  isSample: number;
}

// --- 响应式数据 ---
const router = useRouter();
const authStore = useAuthStore();
const loading = ref(false); // Overall loading for the page
const activeKey = ref(['articles']); // Controls which section (articles/problems) is active

// --- 文章管理相关 ---
const articleList = ref<Article[]>([]);
const articlesLoading = ref(false); // Loading state for article table
const searchKeywordArticle = ref('');
const searchTypeArticle = ref<'title' | 'content' | 'author'>('title');
const articlesPagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});
const isSearchingArticle = ref(false); // Flag to indicate if article search is active

const articleColumns = [
  { title: 'ID', dataIndex: 'articleId', key: 'articleId', width: 80 },
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  {
    title: '作者',
    dataIndex: ['author', 'userName'],
    key: 'author',
    width: 120,
    // Custom render to safely access author.userName
    customRender: ({ record }: { record: Article }) => record.author ? record.author.userName : 'N/A'
  },
  { title: '类型', dataIndex: 'editorType', key: 'editorType', width: 100 },
  { title: '状态', dataIndex: 'state', key: 'state', width: 90 },
  { title: '浏览', dataIndex: 'viewCount', key: 'viewCount', width: 90, sorter: (a: Article, b: Article) => a.viewCount - b.viewCount, },
  { title: '操作', key: 'action', width: 150 },
];

// --- 题目管理相关 ---
const problemList = ref<Problem[]>([]);
const problemsLoading = ref(false); // Loading state for problem table
const searchKeywordProblem = ref('');
const problemsPagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});
const problemColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '难度', dataIndex: 'difficulty', key: 'difficulty', width: 90 },
  { title: '分类', dataIndex: 'category', key: 'category', width: 120 },
  { title: '语言', dataIndex: 'language', key: 'language', width: 100 },
  { title: '操作', key: 'action', width: 250 },
];
const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case '简单': return 'blue';
    case '中等': return 'orange';
    case '困难': return 'red';
    default: return 'default';
  }
};

// --- 测试用例 Modal 相关 ---
const isTestCaseModalVisible = ref(false);
const testCaseModalLoading = ref(false);
const currentProblemForTestCases = ref<Problem | null>(null);
const currentProblemTitle = computed(() => currentProblemForTestCases.value?.title || '');
const testCasesLoading = ref(false);
const testCaseList = ref<TestCase[]>([]);
const testCaseFormRef = ref(); // Reference to the Ant Design Form component
const testCaseAddLoading = ref(false); // Loading state for adding a test case
const testCaseFormState = reactive<CreateTestCaseParams & { isSampleBoolean: boolean }>({
  problemId: 0,
  inputData: '',
  expectedOutput: '',
  isSample: 0,
  isSampleBoolean: false, // Boolean for Ant Design Switch
});
// Watch for changes in isSampleBoolean to update isSample (0 or 1)
watch(() => testCaseFormState.isSampleBoolean, (newVal) => {
  testCaseFormState.isSample = newVal ? 1 : 0;
});

const testCaseColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
  { title: '输入数据', dataIndex: 'inputData', key: 'inputData', ellipsis: true },
  { title: '期望输出', dataIndex: 'expectedOutput', key: 'expectedOutput', ellipsis: true },
  { title: '类型', dataIndex: 'isSample', key: 'isSample', width: 90 },
  { title: '操作', key: 'action', width: 80 },
];


// --- 方法 ---

/**
 * 获取文章数据或搜索文章
 */
async function fetchArticleData() {
  articlesLoading.value = true;
  try {
    let res: AxiosResponse<GetArticleListRes | SearchArticlesRes>;
    if (searchKeywordArticle.value.trim()) {
      // In search mode
      isSearchingArticle.value = true;
      res = await searchArticles(searchKeywordArticle.value.trim(), searchTypeArticle.value);
      if (res.data && res.data.code === 200 && (res.data as SearchArticlesRes).data) {
        // 映射搜索API返回的数据结构到Article接口（搜索API也返回articleInfo包装结构）
        articleList.value = (res.data as SearchArticlesRes).data.map((item: any) => ({
          articleId: item.articleInfo.articleId,
          userId: item.articleInfo.userId,
          title: item.articleInfo.title,
          editorType: item.articleInfo.editorType,
          state: item.articleInfo.state,
          viewCount: item.viewCount,
          author: { userName: item.articleInfo.author?.userName || '未知' },
          summary: item.summary,
          tags: item.tags,
          coverImage: item.coverImage,
        }));
        articlesPagination.total = articleList.value.length; // Total for search results
        articlesPagination.current = 1; // Reset to page 1 for new searches
      } else {
        message.error(res.data.message || '搜索文章失败！');
        articleList.value = [];
        articlesPagination.total = 0;
      }
    } else {
      // In normal paginated list mode
      isSearchingArticle.value = false;
      res = await getArticleList(articlesPagination.current, articlesPagination.pageSize);
      if (res.data && res.data.code === 200 && (res.data as GetArticleListRes).data) {
        // 映射API返回的数据结构到Article接口
        articleList.value = (res.data as GetArticleListRes).data.list.map((item: any) => ({
          articleId: item.articleInfo.articleId,
          userId: item.articleInfo.userId,
          title: item.articleInfo.title,
          editorType: item.articleInfo.editorType,
          state: item.articleInfo.state,
          viewCount: item.viewCount,
          author: { userName: item.articleInfo.author?.userName || '未知' },
          summary: item.summary,
          tags: item.tags,
          coverImage: item.coverImage,
        }));
        articlesPagination.total = (res.data as GetArticleListRes).data.total; // Total for full list
      } else {
        message.error(res.data.message || '获取文章列表失败！');
        articleList.value = [];
        articlesPagination.total = 0;
      }
    }
  } catch (error: any) {
    console.error('Error fetching article data:', error);
    message.error(error.response?.data?.message || '网络错误，无法加载文章列表！');
    articleList.value = [];
    articlesPagination.total = 0;
  } finally {
    articlesLoading.value = false;
  }
}

/**
 * 文章分页改变回调
 */
const onArticlesPageChange = (page: number, pageSize: number) => {
  articlesPagination.current = page;
  articlesPagination.pageSize = pageSize;
  fetchArticleData();
};

/**
 * 处理文章搜索
 */
const handleArticleSearch = () => {
  articlesPagination.current = 1; // Always reset page to 1 when a new search is performed
  fetchArticleData();
};

/**
 * 刷新文章列表 (清空搜索并重置分页)
 */
const refreshArticles = () => {
  searchKeywordArticle.value = ''; // Clear search keyword
  articlesPagination.current = 1;
  articlesPagination.pageSize = 10;
  isSearchingArticle.value = false; // Reset to non-search mode
  fetchArticleData();
};

/**
 * 查看文章详情
 */
const viewArticle = (articleId: number) => router.push(`/articles/${articleId}`);

/**
 * 编辑文章
 */
const editArticle = (articleId: number) => router.push(`/article/edit/${articleId}`);

/**
 * 确认删除文章
 */
const confirmDeleteArticle = (articleId: number, userId: number) => {
  const adminUserId = authStore.user?.userId; // Get admin ID from store
  if (!adminUserId) {
    message.error('管理员用户ID缺失，无法执行删除操作。');
    return;
  }
  Modal.confirm({
    title: '确定删除文章?',
    content: '此操作将永久删除该文章，请谨慎操作！',
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      try {
        loading.value = true;
        // Call backend API to delete article
        const axiosRes = await deleteArticle(adminUserId, articleId); // Assuming API takes adminId and articleId
        if (axiosRes.data.code === 200) {
          message.success('文章删除成功！');
          // Refresh list after successful deletion
          fetchArticleData();
        } else {
          message.error(axiosRes.data.message || '文章删除失败！');
        }
      } catch (error: any) {
        console.error('Error deleting article:', error);
        message.error(error.response?.data?.message || '网络错误，删除失败！');
      } finally {
        loading.value = false;
      }
    },
  });
};

/**
 * 获取题目数据或搜索题目
 */
async function fetchProblemData() {
  problemsLoading.value = true;
  try {
    let resData: AxiosResponse<GetProblemsByPageRes | GetProblemsByTitleRes>;
    if (searchKeywordProblem.value.trim()) {
      resData = await getProblemsByTitle(searchKeywordProblem.value.trim());
      if (resData.data && resData.data.code === 200 && (resData.data as GetProblemsByTitleRes).data) {
        problemList.value = (resData.data as GetProblemsByTitleRes).data;
        problemsPagination.total = problemList.value.length; // Search results total
        problemsPagination.current = 1;
      } else {
        message.error(resData.data.message || '搜索题目失败！');
        problemList.value = [];
        problemsPagination.total = 0;
      }
    } else {
      resData = await getProblemsByPage(problemsPagination.current, problemsPagination.pageSize);
      if (resData.data && resData.data.code === 200 && (resData.data as GetProblemsByPageRes).data) {
        problemList.value = (resData.data as GetProblemsByPageRes).data.list;
        problemsPagination.total = (resData.data as GetProblemsByPageRes).data.total; // Full list total
      } else {
        message.error(resData.data.message || '获取题目列表失败！');
        problemList.value = [];
        problemsPagination.total = 0;
      }
    }
  } catch (error: any) {
    console.error('Error fetching problem data:', error);
    message.error(error.response?.data?.message || '网络错误，无法加载题目列表！');
    problemList.value = [];
    problemsPagination.total = 0;
  } finally {
    problemsLoading.value = false;
  }
}

/**
 * 题目分页改变回调
 */
const onProblemsPageChange = (page: number, pageSize: number) => {
  problemsPagination.current = page;
  problemsPagination.pageSize = pageSize;
  fetchProblemData();
};

/**
 * 处理题目搜索
 */
const handleProblemSearch = () => {
  problemsPagination.current = 1;
  fetchProblemData();
};

/**
 * 刷新题目列表 (清空搜索并重置分页)
 */
const refreshProblems = () => {
  searchKeywordProblem.value = '';
  problemsPagination.current = 1;
  problemsPagination.pageSize = 10;
  fetchProblemData();
};

/**
 * 查看题目详情
 */
const viewProblem = (problemId: number) => router.push(`/problems/${problemId}`);

/**
 * 跳转到创建题目页面
 */
const goToCreateProblem = () => router.push('/problem/publish');

/**
 * 跳转到编辑题目页面
 */
const goToEditProblem = (problemId: number) => router.push(`/problem/publish/${problemId}`);

/**
 * 显示管理测试用例模态框
 */
const showManageTestCasesModal = async (problem: Problem) => {
  currentProblemForTestCases.value = problem;
  testCaseFormState.problemId = problem.id;
  testCaseFormRef.value?.resetFields(); // Reset form fields
  testCaseFormState.isSampleBoolean = false; // Reset switch
  isTestCaseModalVisible.value = true;
  await fetchTestCases(problem.id);
};

/**
 * 处理测试用例模态框确认 (空实现，因为没有确认按钮)
 */
const handleTestCaseModalOk = () => {
  // Logic if there was an "OK" button (e.g., saving all changes)
  // For now, individual adds/deletes handle themselves.
};

/**
 * 处理测试用例模态框取消
 */
const handleTestCaseModalCancel = () => {
  isTestCaseModalVisible.value = false;
  testCaseList.value = []; // Clear test cases when modal closes
};

/**
 * 获取指定题目的测试用例
 */
async function fetchTestCases(problemId: number) {
  testCasesLoading.value = true;
  try {
    const axiosRes: AxiosResponse<GetTestCasesByProblemIdRes> = await getTestCasesByProblemId(problemId);
    if (axiosRes.data.code === 200 && axiosRes.data.data) {
      testCaseList.value = axiosRes.data.data;
    } else {
      message.error(axiosRes.data.message || '获取测试用例失败！');
      testCaseList.value = [];
    }
  } catch (error: any) {
    console.error('Error fetching test cases:', error);
    message.error(error.response?.data?.message || '网络错误，无法加载测试用例！');
    testCaseList.value = [];
  } finally {
    testCasesLoading.value = false;
  }
}

/**
 * 添加测试用例
 */
const addTestCase = async () => {
  try {
    // Validate form fields
    await testCaseFormRef.value.validate();
    testCaseAddLoading.value = true;
    const params: CreateTestCaseParams = {
      problemId: testCaseFormState.problemId,
      inputData: testCaseFormState.inputData,
      expectedOutput: testCaseFormState.expectedOutput,
      isSample: testCaseFormState.isSample,
    };
    const axiosRes = await createTestCase(params);
    if (axiosRes.data.code === 200 && axiosRes.data.data) {
      message.success('测试用例添加成功！');
      testCaseFormRef.value?.resetFields(); // Clear form after success
      testCaseFormState.isSampleBoolean = false; // Reset switch
      await fetchTestCases(testCaseFormState.problemId); // Refresh test cases list
    } else {
      message.error(axiosRes.data.message || '测试用例添加失败！');
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('表单验证失败，请检查填写内容。');
    } else {
      console.error('Error adding test case:', error);
      message.error(error.response?.data?.message || '网络错误，添加失败！');
    }
  } finally {
    testCaseAddLoading.value = false;
  }
};

/**
 * 确认删除测试用例
 */
const confirmDeleteTestCase = async (testCaseId: number) => {
  // TODO: Implement actual test case deletion API call here
  message.warning(`删除测试用例 ${testCaseId} 的功能尚未实现。请您实现 deleteTestCase API。`);
  console.log('删除测试用例', testCaseId);
  // Example of how you would refresh the list after successful deletion:
  // if (currentProblemForTestCases.value?.id) {
  //   await fetchTestCases(currentProblemForTestCases.value.id);
  // }
};


// --- 生命周期钩子 ---
onMounted(() => {
  fetchArticleData(); // Load article data on component mount
});

// Watch for menu tab changes
watch(activeKey, (newKey) => {
  if (newKey[0] === 'articles') {
    // When switching to article management, if not in search mode or article list is empty, reload data
    if (!isSearchingArticle.value || articleList.value.length === 0) {
      fetchArticleData();
    }
  } else if (newKey[0] === 'problems') {
    // When switching to problem management, if problem list is empty, load data
    // (You might want to always fetch if you want fresh data on tab switch)
    if (problemList.value.length === 0) {
      fetchProblemData();
    }
  }
});

// Watch for article search keyword changes to reset search state if cleared
watch(searchKeywordArticle, (newValue) => {
  if (newValue.trim() === '' && isSearchingArticle.value) {
    refreshArticles(); // Calls refresh, which resets pagination and re-fetches data
  }
});
</script>

<style scoped>
/* 复制自文章详情页的布局和侧边栏样式 */
.page-layout {
  display: flex;
  max-width: 1400px; /* 稍微加宽以适应管理后台内容 */
  margin: 30px auto;
  gap: 24px;
  background-color: #f0f2f5; /* 添加一个背景色 */
  padding: 24px;
  border-radius: 12px;
}

.sidebar {
  flex: 0 0 250px;
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  align-self: flex-start; /* 保持侧边栏顶部对齐 */
  transition: box-shadow 0.3s;
}
.sidebar:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

/* 新增：管理后台侧边栏面板样式 */
.admin-panel {
  text-align: center;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f0f0;
}
.admin-icon {
  font-size: 40px;
}
.admin-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-top: 8px;
}

/* 新增：管理后台菜单样式 */
.admin-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.admin-menu li a {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 8px;
  text-decoration: none;
  color: #555;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.3s, color 0.3s;
}
.admin-menu li a:hover {
  background-color: #f0f5ff;
  color: #1890ff;
}
.admin-menu li.active a {
  background-color: #1890ff;
  color: #fff;
}

/* 右侧内容区样式 */
.main-content {
  flex: 1;
  min-width: 0; /* 防止内容过长时撑开布局 */
}

.content-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  /* antd-card 默认有 padding，所以不需要额外设置 */
}

.card-title {
  font-size: 18px;
  font-weight: bold;
}

.pagination-bottom {
  margin-top: 20px;
  text-align: right;
}

.data-table {
  width: 100%;
}

/* Test Case Modal Specific Styles */
.testcase-modal-content {
  padding: 16px;
}

.testcase-modal-content h4 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #333;
}

.code-block {
  background-color: #f0f0f0;
  padding: 8px;
  border-radius: 4px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  white-space: pre-wrap; /* Preserve whitespace and wrap long lines */
  word-break: break-all; /* Break words to prevent overflow */
  max-height: 100px; /* Limit height */
  overflow-y: auto; /* Add scroll if content is too long */
}
</style>