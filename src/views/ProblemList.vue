<template>
  <div class="problem-list-page">
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="gradient-circle circle-1"></div>
      <div class="gradient-circle circle-2"></div>
      <div class="gradient-circle circle-3"></div>
    </div>

    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="sidebar-content">
        <!-- 分类筛选 -->
        <div class="sidebar-section">
          <h3 class="section-title">题目分类</h3>
          <div class="category-grid">
            <a-radio-button 
              value="" 
              :checked="selectedCategory === ''"
              @click="handleCategorySelect('')"
              class="category-item"
            >
              全部分类
            </a-radio-button>
            <a-radio-button 
              v-for="category in categories" 
              :key="category.categoryId" 
              :value="category.categoryName"
              :checked="selectedCategory === category.categoryName"
              @click="handleCategorySelect(category.categoryName)"
              class="category-item"
            >
              {{ category.categoryName }}
            </a-radio-button>
          </div>
        </div>

        <!-- 难度筛选 -->
        <div class="sidebar-section">
          <h3 class="section-title">难度等级</h3>
          <div class="filter-options">
            <a-radio-group v-model:value="selectedDifficulty" @change="handleDifficultyChange" class="filter-group">
              <a-radio-button value="">全部难度</a-radio-button>
              <a-radio-button value="简单" class="difficulty-easy">简单</a-radio-button>
              <a-radio-button value="中等" class="difficulty-medium">中等</a-radio-button>
              <a-radio-button value="困难" class="difficulty-hard">困难</a-radio-button>
            </a-radio-group>
          </div>
    </div>

        <!-- 用户统计信息 -->
        <div v-if="authStore.isLoggedIn" class="sidebar-section">
          <h3 class="section-title">我的统计</h3>
          <div class="user-stats">
            <div class="stat-item">
              <div class="stat-label">通过题目</div>
              <div class="stat-value">{{ userStats.passedProblems }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">提交正确率</div>
              <div class="stat-value">{{ userStats.accuracy }}%</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">总提交次数</div>
              <div class="stat-value">{{ userStats.totalSubmissions }}</div>
            </div>
            
            <div class="difficulty-stats">
              <div class="difficulty-item">
                <div class="difficulty-label easy">简单</div>
                <div class="difficulty-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill easy" 
                      :style="{ width: getDifficultyProgress('easy') + '%' }"
                    ></div>
                  </div>
                  <div class="progress-text">{{ userStats.difficultyStats.easy.passed }}/{{ userStats.difficultyStats.easy.total }}</div>
                </div>
              </div>
              
              <div class="difficulty-item">
                <div class="difficulty-label medium">中等</div>
                <div class="difficulty-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill medium" 
                      :style="{ width: getDifficultyProgress('medium') + '%' }"
                    ></div>
                  </div>
                  <div class="progress-text">{{ userStats.difficultyStats.medium.passed }}/{{ userStats.difficultyStats.medium.total }}</div>
                </div>
              </div>
              
              <div class="difficulty-item">
                <div class="difficulty-label hard">困难</div>
                <div class="difficulty-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill hard" 
                      :style="{ width: getDifficultyProgress('hard') + '%' }"
                    ></div>
                  </div>
                  <div class="progress-text">{{ userStats.difficultyStats.hard.passed }}/{{ userStats.difficultyStats.hard.total }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 热门标签 -->
        <div class="sidebar-section">
          <h3 class="section-title">热门标签</h3>
          <div class="hot-tags">
            <a-tag 
              v-for="tag in statsData.topTags.slice(0, 6)" 
              :key="tag.tagId"
              class="hot-tag"
              @click="searchByTag(tag.tagId)"
            >
              {{ tag.tagName }}
            </a-tag>
          </div>
        </div>
      </div>
    </div>

    <div class="main-content">
      <!-- 头部区域 -->
      <div class="header-section">
        <div class="title-section">
          <h1 class="main-title">题目中心</h1>
          <p class="subtitle">挑战算法题目，提升编程技能</p>
        </div>
        <div class="header-actions">
          <a-input-search
            v-model:value="searchKeyword"
            placeholder="搜索题目标题..."
            enter-button="搜索"
            @search="handleTitleSearch"
            size="large"
            class="header-search-input"
          />
          <a-button size="large" @click="resetSearch" class="header-reset-button">
            <template #icon><ReloadOutlined /></template>
            重置
          </a-button>
          <a-button 
            v-if="authStore.isAdmin" 
            type="primary" 
            size="large" 
            @click="goToPublish" 
            class="header-publish-button"
          >
            <template #icon><PlusOutlined /></template>
            发布题目
          </a-button>
        </div>
      </div>

      <!-- 题目列表 -->
      <div class="problems-container">
        <div class="problems-table">
          <div class="table-header">
            <div class="col-id">题号</div>
            <div class="col-title">题目标题</div>
            <div class="col-difficulty">难度</div>
            <div class="col-category">分类</div>
            <div class="col-status">状态</div>
            <div class="col-tags">标签</div>
            <div class="col-actions">操作</div>
    </div>

          <div v-if="problems.length === 0" class="empty-state">
            <a-empty description="暂无题目">
              <template #image>
                <CodeOutlined style="font-size: 64px; color: #d9d9d9;" />
              </template>
            </a-empty>
    </div>

          <div v-else class="table-body">
            <div 
              v-for="problem in problems" 
              :key="problem.id" 
              class="table-row"
              @click="goToDetail(problem.id)"
            >
              <div class="col-id">
                <span class="problem-id">{{ problem.id }}</span>
              </div>
              <div class="col-title">
                <div class="problem-title">{{ problem.title }}</div>
                <div class="problem-desc" v-html="getProblemDescription(problem.description)"></div>
              </div>
              <div class="col-difficulty">
                <a-tag :color="getDifficultyColor(problem.difficulty)" class="difficulty-tag">
                  {{ problem.difficulty }}
                </a-tag>
              </div>
              <div class="col-category">
                <span class="category-text">{{ problem.category }}</span>
              </div>
              <div class="col-status">
                <a-tag :color="getStatusColor(problem.id)" class="status-tag">
                  {{ getStatusText(problem.id) }}
                </a-tag>
              </div>
              <div class="col-tags">
                <div class="tags-container">
                  <a-tag 
                    v-for="tag in problem.tags.slice(0, 2)" 
                    :key="tag.tagId" 
                    size="small"
                    class="problem-tag"
                  >
                    {{ tag.tagName }}
                  </a-tag>
                  <span v-if="problem.tags.length > 2" class="more-tags">+{{ problem.tags.length - 2 }}</span>
                </div>
              </div>
              <div class="col-actions">
                <a-button type="primary" size="small" @click.stop="goToDetail(problem.id)" class="action-btn">
                  开始做题
                </a-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div v-if="!isSearching && problems.length > 0" class="pagination-container">
          <a-pagination
            v-model:current="pageNum"
            :total="total"
            :page-size="pageSize"
            :show-size-changer="false"
            :show-quick-jumper="true"
            @change="fetchProblems"
            class="pagination"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
// Import Ant Design icons
import { 
  ReloadOutlined, 
  PlusOutlined, 
  CodeOutlined
} from '@ant-design/icons-vue';
import {
  getProblemsByPage,
  getProblemsByTitle,
  getProblemsByDifficulty,
  getProblemsByTag,
  getProblemsByCategory,
  getAllCategories,
  getSubmissionsByUserIdAndProblemId,
  getSubmissionsByUserId,
  type GetProblemsByPageRes,
  type GetProblemsByTitleRes,
  type GetProblemsByDifficultyRes,
  type GetProblemsByTagRes,
  type GetProblemsByCategoryRes,
  type GetAllCategoriesRes
} from '@/api/problems';
import { getArticleStats, type GetArticleStatsRes } from '@/api/article';
import { useAuthStore } from '@/store/auth';
import type { AxiosResponse } from 'axios';

// Define types based on your API responses for problems
type Problem = GetProblemsByPageRes['data']['list'][0];
type Category = { categoryName: string; categoryId: number };

// 题目状态类型
type ProblemStatus = '未尝试' | '尝试中' | '已通过';

// 提交记录接口
interface SubmissionRecord {
  id: number;
  problemId: number;
  userId: number;
  status: string;
  passedCases: number;
  totalCases: number;
  submittedTime: Record<string, unknown>;
}

const problems = ref<Problem[]>([]);
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);

const searchKeyword = ref('');
const isSearching = ref(false);

// 筛选状态
const selectedCategory = ref('');
const selectedDifficulty = ref('');

// 分类数据
const categories = ref<Category[]>([]);

// 统计数据
const statsData = ref<GetArticleStatsRes['data']>({
  topArticles: [],
  topAuthors: [],
  articleCount: 0,
  authorCount: 0,
  topTags: [],
  tagCount: 0
});

// 用户状态
const authStore = useAuthStore();
const router = useRouter();

// 题目状态映射
const problemStatusMap = ref<Map<number, ProblemStatus>>(new Map());

// 用户统计信息
interface UserStats {
  totalSubmissions: number;
  passedProblems: number;
  totalProblems: number;
  accuracy: number;
  difficultyStats: {
    easy: { total: number; passed: number };
    medium: { total: number; passed: number };
    hard: { total: number; passed: number };
  };
}

const userStats = ref<UserStats>({
  totalSubmissions: 0,
  passedProblems: 0,
  totalProblems: 0,
  accuracy: 0,
  difficultyStats: {
    easy: { total: 0, passed: 0 },
    medium: { total: 0, passed: 0 },
    hard: { total: 0, passed: 0 }
  }
});
const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case '简单': return 'green';
    case '中等': return 'orange';
    case '困难': return 'red';
    default: return 'default';
  }
};

// 获取用户对特定题目的提交记录
const fetchProblemSubmissions = async (problemId: number): Promise<SubmissionRecord[]> => {
  if (!authStore.user?.userId) {
    console.log('用户未登录，无法获取提交记录');
    return [];
  }
  
  try {
    console.log(`fetchProblemSubmissions: 获取题目 ${problemId} 的提交记录`);
    const response = await getSubmissionsByUserIdAndProblemId(authStore.user.userId, problemId);
    console.log('fetchProblemSubmissions: API响应:', response);
    
    if (response.data.code === 200 && response.data.data) {
      const submissions = response.data.data.map((item: any) => ({
        id: item.id,
        problemId: item.problemId,
        userId: item.userId,
        status: item.status,
        passedCases: item.passedCases,
        totalCases: item.totalCases,
        submittedTime: item.submittedTime,
      }));
      console.log(`fetchProblemSubmissions: 题目 ${problemId} 提交记录获取成功:`, submissions);
      return submissions;
    } else {
      console.log(`fetchProblemSubmissions: 题目 ${problemId} 无提交记录`);
      return [];
    }
  } catch (error) {
    console.error(`fetchProblemSubmissions: 获取题目 ${problemId} 提交记录异常:`, error);
    return [];
  }
};

// 判断题目状态
const getProblemStatus = (submissions: SubmissionRecord[]): ProblemStatus => {
  if (submissions.length === 0) {
    return '未尝试';
  }
  
  // 检查是否有通过的记录（passedCases === totalCases 且 totalCases > 0）
  const hasPassed = submissions.some(sub => 
    sub.passedCases === sub.totalCases && sub.totalCases > 0
  );
  
  if (hasPassed) {
    return '已通过';
  } else {
    return '尝试中';
  }
};

// 获取题目状态文本
const getStatusText = (problemId: number) => {
  return problemStatusMap.value.get(problemId) || '未尝试';
};

// 获取题目状态颜色
const getStatusColor = (problemId: number) => {
  const status = problemStatusMap.value.get(problemId) || '未尝试';
  switch (status) {
    case '已通过':
      return 'success';
    case '尝试中':
      return 'processing';
    case '未尝试':
      return 'default';
    default:
      return 'default';
  }
};

// 计算难度进度百分比
const getDifficultyProgress = (difficulty: 'easy' | 'medium' | 'hard') => {
  const stats = userStats.value.difficultyStats[difficulty];
  if (stats.total === 0) return 0;
  return Math.round((stats.passed / stats.total) * 100);
};

// 处理题目描述，移除Markdown格式字符
const getProblemDescription = (description: string) => {
  if (!description) return '';
  
  // 移除Markdown格式字符
  let cleanDesc = description
    .replace(/#{1,6}\s+/g, '') // 移除标题标记
    .replace(/\*\*(.*?)\*\*/g, '$1') // 移除粗体标记
    .replace(/\*(.*?)\*/g, '$1') // 移除斜体标记
    .replace(/`([^`]+)`/g, '$1') // 移除行内代码标记
    .replace(/```[\s\S]*?```/g, '') // 移除代码块
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // 移除链接，保留文本
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '') // 移除图片
    .replace(/\n+/g, ' ') // 替换换行为空格
    .replace(/\s+/g, ' ') // 合并多个空格
    .trim();
  
  // 限制长度并添加省略号
  if (cleanDesc.length > 100) {
    cleanDesc = cleanDesc.substring(0, 100) + '...';
  }
  
  return cleanDesc;
};

// 获取统计数据
const fetchStats = async () => {
  try {
    const res = await getArticleStats(5, 5, 6); // 获取前5篇热门文章，前5位热门作者，前6个热门标签
    if (res.data.code === 200) {
      statsData.value = res.data.data;
    }
  } catch (error) {
    console.error('获取统计数据失败:', error);
  }
};

// 获取分类数据
const fetchCategories = async () => {
  try {
    const res = await getAllCategories();
    console.log('分类API响应:', res.data);
    if (res.data.code === 200) {
      // 处理API返回的数据格式
      const categoryData = res.data.data;
      if (Array.isArray(categoryData)) {
        categories.value = categoryData.map((item: any, index: number) => ({
          categoryId: item.categoryId || index + 1,
          categoryName: item.categoryName || item.name || item
        }));
      }
      console.log('处理后的分类数据:', categories.value);
    } else {
      console.error('获取分类失败:', res.data.message);
    }
  } catch (error) {
    console.error('获取分类数据失败:', error);
  }
};

// 获取所有题目的状态
const fetchAllProblemStatuses = async () => {
  if (!problems.value || problems.value.length === 0) {
    console.log('fetchAllProblemStatuses: 无题目数据');
    return;
  }
  
  console.log('fetchAllProblemStatuses: 开始获取所有题目的提交状态');
  
  try {
    const statusPromises = problems.value.map(async (problem) => {
      const submissions = await fetchProblemSubmissions(problem.id);
      const status = getProblemStatus(submissions);
      problemStatusMap.value.set(problem.id, status);
      console.log(`题目 ${problem.id} (${problem.title}) 状态: ${status}`);
      return { problem, status, submissions };
    });
    
    const results = await Promise.all(statusPromises);
    
    // 计算用户统计信息
    await calculateUserStats(results);
    
    console.log('fetchAllProblemStatuses: 所有题目状态获取完成');
  } catch (error) {
    console.error('fetchAllProblemStatuses: 获取题目状态异常:', error);
  }
};

// 计算用户统计信息
const calculateUserStats = async (results: Array<{ problem: Problem; status: ProblemStatus; submissions: SubmissionRecord[] }>) => {
  if (!authStore.user?.userId) {
    console.log('用户未登录，无法计算统计信息');
    return;
  }

  try {
    // 获取用户所有提交记录
    const allSubmissions = await getUserAllSubmissions();
    
    // 统计用户总共通过的题目数（去重）
    const allPassedProblemIds = new Set<number>();
    allSubmissions.forEach(sub => {
      if (sub.passedCases === sub.totalCases && sub.totalCases > 0) {
        allPassedProblemIds.add(sub.problemId);
      }
    });

    // 统计当前页面各难度题目数量
    const difficultyStats = {
      easy: { total: 0, passed: 0 },
      medium: { total: 0, passed: 0 },
      hard: { total: 0, passed: 0 }
    };

    // 遍历当前页面的题目
    results.forEach(({ problem, status, submissions }) => {
      // 统计各难度题目数量
      const difficulty = problem.difficulty;
      if (difficulty === '简单') {
        difficultyStats.easy.total++;
        if (status === '已通过') {
          difficultyStats.easy.passed++;
        }
      } else if (difficulty === '中等') {
        difficultyStats.medium.total++;
        if (status === '已通过') {
          difficultyStats.medium.passed++;
        }
      } else if (difficulty === '困难') {
        difficultyStats.hard.total++;
        if (status === '已通过') {
          difficultyStats.hard.passed++;
        }
      }
    });

    // 计算正确率
    const totalSubmissions = allSubmissions.length;
    const correctSubmissions = allSubmissions.filter(sub => 
      sub.passedCases === sub.totalCases && sub.totalCases > 0
    ).length;
    const accuracy = totalSubmissions > 0 ? (correctSubmissions / totalSubmissions) * 100 : 0;

    // 更新统计信息
    userStats.value = {
      totalSubmissions,
      passedProblems: allPassedProblemIds.size, // 使用总共通过的题目数
      totalProblems: results.length, // 当前页面的题目数
      accuracy: Math.round(accuracy * 100) / 100,
      difficultyStats
    };

    console.log('用户统计信息计算完成:', userStats.value);
  } catch (error) {
    console.error('计算用户统计信息失败:', error);
  }
};

// 获取用户所有提交记录
const getUserAllSubmissions = async (): Promise<SubmissionRecord[]> => {
  if (!authStore.user?.userId) {
    return [];
  }

  try {
    const response = await getSubmissionsByUserId(authStore.user.userId);
    if (response.data.code === 200 && response.data.data) {
      return response.data.data.map((item: any) => ({
        id: item.id,
        problemId: item.problemId,
        userId: item.userId,
        status: item.status,
        passedCases: item.passedCases,
        totalCases: item.totalCases,
        submittedTime: item.submittedTime,
      }));
    }
    return [];
  } catch (error) {
    console.error('获取用户所有提交记录失败:', error);
    return [];
  }
};

// 获取题目列表
async function fetchProblems() {
  try {
    const res = await getProblemsByPage(pageNum.value, pageSize.value);
    if (res.data.code === 200) {
      problems.value = res.data.data.list;
      total.value = res.data.data.total;
      // 获取题目后立即获取状态
      await fetchAllProblemStatuses();
    } else {
      message.error(res.data.message || '获取题目列表失败');
    }
  } catch (e: any) {
    console.error('获取题目失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
  }
}

// 按标题搜索
const handleTitleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    resetSearch();
    return;
  }
  
  try {
    isSearching.value = true;
    const res = await getProblemsByTitle(searchKeyword.value);
    if (res.data.code === 200) {
      problems.value = res.data.data;
      total.value = res.data.data.length;
      // 获取搜索结果的状态
      await fetchAllProblemStatuses();
    } else {
      message.error(res.data.message || '搜索失败');
    }
  } catch (e: any) {
    console.error('搜索题目失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
  }
};

// 按标签搜索
const searchByTag = async (tagId: number) => {
  try {
    isSearching.value = true;
    const res = await getProblemsByTag(tagId);
    if (res.data.code === 200) {
      problems.value = res.data.data;
      total.value = res.data.data.length;
      // 获取搜索结果的状态
      await fetchAllProblemStatuses();
    } else {
      message.error(res.data.message || '按标签搜索失败');
    }
  } catch (e: any) {
    console.error('按标签搜索失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
  }
};

// 分类选择处理
const handleCategorySelect = async (categoryName: string) => {
  selectedCategory.value = categoryName;
  await handleCategoryChange();
};

// 分类筛选
const handleCategoryChange = async () => {
  if (!selectedCategory.value) {
    resetSearch();
    return;
  }
  
  try {
    isSearching.value = true;
    const res = await getProblemsByCategory(selectedCategory.value);
    if (res.data.code === 200) {
      problems.value = res.data.data;
      total.value = res.data.data.length;
      // 获取筛选结果的状态
      await fetchAllProblemStatuses();
    } else {
      message.error(res.data.message || '按分类筛选失败');
    }
  } catch (e: any) {
    console.error('按分类筛选失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
  }
};

// 难度筛选
const handleDifficultyChange = async () => {
  if (!selectedDifficulty.value) {
    resetSearch();
    return;
  }
  
  try {
    isSearching.value = true;
    const res = await getProblemsByDifficulty(selectedDifficulty.value);
    if (res.data.code === 200) {
      problems.value = res.data.data;
      total.value = res.data.data.length;
      // 获取筛选结果的状态
      await fetchAllProblemStatuses();
    } else {
      message.error(res.data.message || '按难度筛选失败');
    }
  } catch (e: any) {
    console.error('按难度筛选失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
  }
};

const resetSearch = () => {
  searchKeyword.value = '';
  selectedCategory.value = '';
  selectedDifficulty.value = '';
  isSearching.value = false;
  pageNum.value = 1;
  fetchProblems();
};

function goToDetail(id: number) {
  router.push(`/problems/${id}`);
}

function goToPublish() {
  router.push('/problem/publish');
}

// 监听搜索关键词变化
watch(searchKeyword, (newValue) => {
  if (newValue.trim() === '' && isSearching.value) {
    resetSearch();
  }
});

onMounted(() => {
  fetchProblems();
  fetchStats();
  fetchCategories();
});
</script>

<style scoped>
/* 页面整体布局 */
.problem-list-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
  overflow-x: hidden;
  display: flex;
  align-items: flex-start;
}

/* 侧边栏 */
.sidebar {
  width: 280px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: sticky;
  top: 20px;
  height: fit-content;
  z-index: 100;
  margin: 20px;
  flex-shrink: 0;
}

.sidebar-content {
  padding: 24px;
}

.sidebar-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #e9ecef;
  position: relative;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 30px;
  height: 2px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 1px;
}

/* 筛选选项 */
.filter-options {
  margin-bottom: 16px;
}

.filter-group {
  width: 100%;
}

.filter-group :deep(.ant-radio-button-wrapper) {
  border-radius: 6px;
  margin: 4px;
  border: 1px solid #e9ecef;
  background: #f8f9fa;
  color: #6c757d;
  font-size: 12px;
  padding: 4px 12px;
  height: auto;
  line-height: 1.4;
}

.filter-group :deep(.ant-radio-button-wrapper:hover) {
  color: #1890ff;
  border-color: #91d5ff;
  background: #e6f7ff;
}

.filter-group :deep(.ant-radio-button-wrapper-checked) {
  background: #1890ff;
  border-color: #1890ff;
  color: white;
}

/* 分类网格布局 */
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.category-item {
  font-size: 11px !important;
  padding: 6px 8px !important;
  height: auto !important;
  line-height: 1.2 !important;
  text-align: center;
  border-radius: 6px !important;
  border: 1px solid #e9ecef !important;
  background: #f8f9fa !important;
  color: #6c757d !important;
  transition: all 0.3s ease !important;
}

.category-item:hover {
  color: #1890ff !important;
  border-color: #91d5ff !important;
  background: #e6f7ff !important;
  transform: translateY(-1px);
}

.category-item.ant-radio-button-wrapper-checked {
  background: #1890ff !important;
  border-color: #1890ff !important;
  color: white !important;
}

/* 用户统计信息 */
.user-stats {
  padding: 16px 0;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f2f5;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #1890ff;
}

.difficulty-stats {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f5;
}

.difficulty-item {
  margin-bottom: 12px;
}

.difficulty-item:last-child {
  margin-bottom: 0;
}

.difficulty-label {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.difficulty-label.easy {
  color: #52c41a;
}

.difficulty-label.medium {
  color: #fa8c16;
}

.difficulty-label.hard {
  color: #f5222d;
}

.difficulty-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #f0f2f5;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-fill.easy {
  background: linear-gradient(90deg, #52c41a, #73d13d);
}

.progress-fill.medium {
  background: linear-gradient(90deg, #fa8c16, #ffc53d);
}

.progress-fill.hard {
  background: linear-gradient(90deg, #f5222d, #ff7875);
}

.progress-text {
  font-size: 11px;
  color: #999;
  font-weight: 500;
  min-width: 40px;
  text-align: right;
}

/* 难度按钮特殊样式 */
.difficulty-easy :deep(.ant-radio-button-wrapper) {
  color: #52c41a;
}

.difficulty-medium :deep(.ant-radio-button-wrapper) {
  color: #fa8c16;
}

.difficulty-hard :deep(.ant-radio-button-wrapper) {
  color: #f5222d;
}

/* 热门标签 */
.hot-tags {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  grid-template-rows: repeat(2, 28px);
  min-height: 64px;
}

.hot-tag {
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 500;
  background: #f0f8ff;
  color: #1890ff;
  border: 1px solid #d6e4ff;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 3px rgba(24, 144, 255, 0.1);
}

.hot-tag:hover {
  background: #e6f7ff;
  color: #0050b3;
  border-color: #91d5ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.2);
}

/* 主内容区域 */
.main-content {
  flex: 1;
  padding: 20px;
  max-width: calc(100vw - 340px);
  min-width: 0;
}

/* 背景装饰 */
.background-decoration {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.gradient-circle {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(45deg, rgba(0, 0, 0, 0.03), rgba(0, 0, 0, 0.01));
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.circle-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  right: 15%;
  animation-delay: 2s;
}

.circle-3 {
  width: 100px;
  height: 100px;
  bottom: 20%;
  left: 20%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

/* 头部区域 */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding: 24px 28px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.header-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  opacity: 0.8;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-search-input {
  width: 300px;
}

.header-search-input :deep(.ant-input) {
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.header-search-input :deep(.ant-input-search-button) {
  border-radius: 0 8px 8px 0;
  background: #1890ff;
  border: none;
}

.header-reset-button {
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  padding: 0 20px;
  border-radius: 8px;
  border: 1px solid #d9d9d9;
  background: #fff;
  color: #666;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.header-reset-button:hover {
  border-color: #1890ff;
  color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
  background: rgba(24, 144, 255, 0.05);
}

.header-publish-button {
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  background: #1890ff;
  border: none;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
  transition: all 0.3s ease;
}

.header-publish-button:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.4);
}

.title-section {
  flex: 1;
}

.main-title {
  font-size: 2.2rem;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 8px 0;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.subtitle {
  font-size: 1rem;
  color: #7c8db5;
  margin: 0;
  font-weight: 400;
  line-height: 1.4;
}

/* 题目列表容器 */
.problems-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
}

/* 题目表格 */
.problems-table {
  width: 100%;
}

.table-header {
  display: grid;
  grid-template-columns: 80px 1fr 100px 120px 100px 200px 120px;
  gap: 16px;
  padding: 16px 24px;
  background: #f8f9fa;
  border-bottom: 2px solid #e9ecef;
  font-weight: 600;
  color: #495057;
  font-size: 14px;
}

.table-body {
  min-height: 400px;
}

.table-row {
  display: grid;
  grid-template-columns: 80px 1fr 100px 120px 100px 200px 120px;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f2f5;
  cursor: pointer;
  transition: all 0.3s ease;
  align-items: center;
}

.table-row:hover {
  background: #f8f9fa;
  transform: translateX(4px);
}

.table-row:last-child {
  border-bottom: none;
}

/* 表格列样式 */
.col-id {
  text-align: center;
}

.problem-id {
  font-weight: 600;
  color: #1890ff;
  font-size: 16px;
}

.col-title {
  min-width: 0;
}

.problem-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.problem-desc {
  font-size: 12px;
  color: #6c757d;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.col-difficulty {
  text-align: center;
}

.difficulty-tag {
  font-weight: 600;
  border-radius: 4px;
}

.col-category {
  text-align: center;
}

.category-text {
  font-size: 14px;
  color: #495057;
  font-weight: 500;
}

.col-status {
  text-align: center;
}

.status-tag {
  font-weight: 600;
  border-radius: 4px;
}

.col-tags {
  min-width: 0;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}

.problem-tag {
  font-size: 11px;
  border-radius: 4px;
  padding: 2px 6px;
  height: auto;
  line-height: 1.2;
}

.more-tags {
  font-size: 11px;
  color: #6c757d;
  font-weight: 500;
}

.col-actions {
  text-align: center;
}

.action-btn {
  font-weight: 500;
  border-radius: 6px;
  height: 28px;
  padding: 0 12px;
  font-size: 12px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 20px;
}

/* 分页容器 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 0;
  padding: 24px;
  background: rgba(248, 249, 250, 0.8);
  backdrop-filter: blur(10px);
}

.pagination {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  padding: 20px 30px;
  border-radius: 15px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.pagination :deep(.ant-pagination-item) {
  border-radius: 8px;
  border: 2px solid #f0f0f0;
  margin: 0 4px;
}

.pagination :deep(.ant-pagination-item-active) {
  background: #1890ff;
  border-color: #1890ff;
}

.pagination :deep(.ant-pagination-item-active a) {
  color: white;
}

.pagination :deep(.ant-pagination-prev),
.pagination :deep(.ant-pagination-next) {
  border-radius: 8px;
  border: 2px solid #f0f0f0;
  margin: 0 4px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .table-header,
  .table-row {
    grid-template-columns: 60px 1fr 80px 100px 80px 150px 100px;
  }
}

@media (max-width: 900px) {
  .sidebar {
    position: fixed;
    left: -280px;
    top: 0;
    height: 100vh;
    transform: translateX(0);
    transition: transform 0.3s ease;
    z-index: 1000;
    margin: 0;
  }
  
  .sidebar.open {
    transform: translateX(280px);
  }
  
  .main-content {
    margin-left: 0;
    padding: 15px;
    max-width: 100%;
  }
  
  .header-section {
    flex-direction: column;
    gap: 20px;
    text-align: center;
    padding: 20px;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }
  
  .header-search-input {
    width: 100%;
  }
  
  .header-reset-button {
    width: 100%;
  }
  
  .main-title {
    font-size: 1.8rem;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
    text-align: left;
  }
  
  .table-header {
    display: none;
  }
  
  .table-row {
    display: block;
    padding: 16px;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    margin-bottom: 12px;
  }
  
  .col-id,
  .col-difficulty,
  .col-category,
  .col-status,
  .col-tags,
  .col-actions {
    margin-bottom: 8px;
  }
  
  .col-id::before {
    content: "题号: ";
    font-weight: 600;
    color: #495057;
  }
  
  .col-difficulty::before {
    content: "难度: ";
    font-weight: 600;
    color: #495057;
  }
  
  .col-category::before {
    content: "分类: ";
    font-weight: 600;
    color: #495057;
  }
  
  .col-status::before {
    content: "状态: ";
    font-weight: 600;
    color: #495057;
  }
  
  .col-tags::before {
    content: "标签: ";
    font-weight: 600;
    color: #495057;
  }
}

@media (max-width: 480px) {
  .main-title {
    font-size: 1.6rem;
  }
  
  .subtitle {
    font-size: 0.9rem;
  }
  
  .sidebar {
    width: 280px;
  }
}
</style>