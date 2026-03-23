<template>
  <div class="article-list-page">
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="gradient-circle circle-1"></div>
      <div class="gradient-circle circle-2"></div>
      <div class="gradient-circle circle-3"></div>
    </div>

    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="sidebar-content">

        <!-- 热门文章 -->
        <div class="sidebar-section">
          <h3 class="section-title">热门文章</h3>
          <div class="hot-articles">
            <div 
              v-for="article in statsData.topArticles" 
              :key="article.articleId"
              class="hot-article-item"
              @click="goToDetail(article.articleId)"
            >
              <div class="article-title">{{ article.title }}</div>
              <div class="article-meta">
                <span class="author">{{ article.author.userName }}</span>
                <span class="views">{{ article.viewCount }} 阅读</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 热门作者 -->
        <div class="sidebar-section">
          <h3 class="section-title">热门作者</h3>
          <div class="hot-authors">
            <div 
              v-for="author in statsData.topAuthors" 
              :key="author.userId"
              class="hot-author-item"
              @click="searchByAuthor(author.userName)"
            >
              <img 
                :src="getAuthorAvatar(author.userName)" 
                :alt="author.userName"
                class="author-avatar"
                @error="handleAvatarError"
              />
              <div class="author-info">
                <div class="author-name">{{ author.userName }}</div>
                <div class="author-official" v-if="author.isManager === 1">
                  <CrownOutlined class="official-icon" />
                  CodeHub官方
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
          <h1 class="main-title">文章中心</h1>
          <p class="subtitle">发现精彩内容，分享知识见解</p>
        </div>
        <div class="header-actions">
      <a-input-search
        v-model:value="searchKeyword"
            placeholder="搜索文章内容..."
        enter-button="搜索"
            @search="handleContentSearch"
        size="large"
            class="header-search-input"
          />
          <a-button size="large" @click="resetSearch" class="header-reset-button">
            <template #icon><ReloadOutlined /></template>
            重置
          </a-button>
          <a-button type="primary" size="large" @click="goToPublish" class="header-publish-button">
            <template #icon><EditOutlined /></template>
            发布文章
          </a-button>
        </div>
    </div>

      <!-- 文章列表 -->
      <div class="articles-grid">
        <div v-for="item in articles" :key="item.articleInfo.articleId" class="article-card" @click="goToDetail(item.articleInfo.articleId)">
          <div class="article-image">
            <div v-if="getArticleCoverImage(item)" class="cover-image">
              <img :src="getArticleCoverImage(item)" :alt="item.articleInfo.title" />
            </div>
            <div v-else class="text-cover">
              <div class="cover-text" v-html="getArticleCoverTextHtml(item)"></div>
            </div>
            <div v-if="getArticleTags(item).length > 0" class="article-tags">
              <div v-for="tag in getArticleTags(item).slice(0, 3)" :key="tag.tagId" class="article-tag">
                <TagOutlined />
                {{ tag.tagName }}
              </div>
            </div>
          </div>
          <div class="article-content">
            <h3 class="article-title">{{ item.articleInfo.title }}</h3>
            <div class="article-meta">
              <div class="author-info">
                <img 
                  :src="getAuthorAvatar(item.articleInfo.author?.userName || '')" 
                  :alt="item.articleInfo.author?.userName || '未知作者'"
                  class="author-avatar-small"
                  @error="handleAvatarError"
                />
                <div class="author-details">
                  <span v-if="item.articleInfo.author?.isManager === 1" class="author-official">
                    <CrownOutlined />
                    CodeHub官方
                  </span>
                  <span v-else class="author-name">{{ item.articleInfo.author?.userName || '未知作者' }}</span>
                </div>
              </div>
              <div class="article-stats">
                <span class="stat-item">
                  <EyeOutlined />
                  {{ item.articleInfo.viewCount || 0 }}
                </span>
              </div>
            </div>
          </div>
          <div class="article-actions">
            <a-button type="text" class="read-more-btn">
              阅读更多 <RightOutlined />
            </a-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="articles.length === 0" class="empty-state">
        <a-empty description="暂无文章">
          <template #image>
            <FileTextOutlined style="font-size: 64px; color: #d9d9d9;" />
      </template>
        </a-empty>
      </div>

      <!-- 分页 -->
      <div v-if="!isSearching && articles.length > 0" class="pagination-container">
        <a-pagination
          v-model:current="pageNum"
          :total="total"
          :page-size="pageSize"
          :show-size-changer="false"
          :show-quick-jumper="true"
          @change="fetchArticles"
          class="pagination"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
// Import Ant Design icons
import { 
  EditOutlined, 
  EyeOutlined, 
  RightOutlined, 
  SearchOutlined, 
  FileTextOutlined, 
  UserOutlined, 
  ReloadOutlined, 
  TagOutlined, 
  ClockCircleOutlined,
  CrownOutlined
} from '@ant-design/icons-vue';
import { 
  getArticleList, 
  searchArticles, 
  getArticleDetail, 
  getArticleStats, 
  searchArticlesByTagId,
  searchArticlesByAuthor,
  searchArticlesByContent,
  searchArticlesByTag,
  searchArticlesByTitle,
  type SearchArticlesRes, 
  type GetArticleDetailRes, 
  type GetArticleStatsRes,
  type SearchArticlesByAuthorRes,
  type SearchArticlesByContentRes,
  type SearchArticlesByTagRes,
  type SearchArticlesByTagIdRes,
  type SearchArticlesByTitleRes
} from '@/api/article';
import { getUserPhoto } from '@/api/user';

const articles = ref<any[]>([]);
const pageNum = ref(1);
const pageSize = ref(8);
const total = ref(0);

const searchKeyword = ref('');
const selectedSearchType = ref('title');
const isSearching = ref(false);

// 新接口已包含所有信息，无需缓存

// 统计数据
const statsData = ref<GetArticleStatsRes['data']>({
  topArticles: [],
  topAuthors: [],
  articleCount: 0,
  authorCount: 0,
  topTags: [],
  tagCount: 0
});

// 作者头像缓存
const authorAvatarCache = new Map<string, string>();
// 头像加载状态
const avatarLoadingStates = new Map<string, boolean>();

const router = useRouter();
const route = useRoute();

// 日期格式化函数
const formatDate = (dateString: string) => {
  if (!dateString) return '未知时间';
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays}天前`;
  if (diffDays < 30) return `${Math.ceil(diffDays / 7)}周前`;
  if (diffDays < 365) return `${Math.ceil(diffDays / 30)}个月前`;
  return `${Math.ceil(diffDays / 365)}年前`;
};

// 获取文章封面图片
const getArticleCoverImage = (article: any) => {
  // 直接使用后端返回的封面图片URL
  if (article.coverImage) {
    return article.coverImage;
  }
  
  // 如果没有封面图片，尝试从内容中提取
  const content = article.summary || '';
  const editorType = article.articleInfo?.editorType;
  
  if (editorType === 'markdown') {
    // 查找markdown格式的图片 ![alt](url)
    const markdownImgRegex = /!\[([^\]]*)\]\(([^)]+)\)/i;
    const match = content.match(markdownImgRegex);
    return match ? match[2] : null;
  } else {
    // 查找HTML格式的图片
    const imgRegex = /<img[^>]+src="([^"]+)"[^>]*>/i;
    const match = content.match(imgRegex);
    return match ? match[1] : null;
  }
};

// 获取文章封面文字（纯文本）
const getArticleCoverText = (article: any) => {
  // 直接使用后端返回的摘要内容
  const content = article.summary || '';
  const title = article.articleInfo?.title || article.title;
  
  if (!content) return title;
  
  const editorType = article.articleInfo?.editorType;
  let textContent = '';
  
  if (editorType === 'markdown') {
    // 处理markdown内容，保留格式但简化
    textContent = content
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '') // 移除图片
      .replace(/```[\s\S]*?```/g, '') // 移除代码块
      .replace(/`([^`]+)`/g, '$1') // 保留行内代码文本
      .replace(/\*\*(.*?)\*\*/g, '$1') // 保留粗体文本
      .replace(/\*(.*?)\*/g, '$1') // 保留斜体文本
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // 保留链接文本
      .replace(/\n+/g, ' ') // 替换换行
      .trim();
  } else {
    // 富文本内容，移除HTML标签
    textContent = content.replace(/<[^>]*>/g, '').trim();
  }
  
  // 取前20个字符作为封面文字
  return textContent.substring(0, 20) || title;
};

// 获取文章封面文字（HTML格式，支持markdown渲染）
const getArticleCoverTextHtml = (article: any) => {
  // 直接使用后端返回的摘要内容
  const content = article.summary || '';
  const title = article.articleInfo?.title || article.title;
  
  if (!content) return title;
  
  const editorType = article.articleInfo?.editorType;
  let textContent = '';
  
  if (editorType === 'markdown') {
    // 处理markdown内容，转换为HTML
    textContent = content
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '') // 移除图片
      .replace(/```[\s\S]*?```/g, '') // 移除代码块
      .replace(/`([^`]+)`/g, '<code>$1</code>') // 转换行内代码
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // 转换粗体
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // 转换斜体
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // 保留链接文本
      .replace(/^#{1,6}\s+(.*)$/gm, '<h1>$1</h1>') // 转换标题为h1
      .replace(/\n+/g, ' ') // 替换换行
      .trim();
  } else {
    // 富文本内容，直接使用
    textContent = content;
  }
  
  // 移除HTML标签计算纯文本长度，限制为10个字符
  const plainText = textContent.replace(/<[^>]*>/g, '');
  const limitedText = plainText.substring(0, 10);
  
  // 如果截断了，重新构建HTML，保持格式
  if (plainText.length > 10) {
    // 简单处理：如果超过10个字符，只保留前10个字符的纯文本
    return limitedText;
  }
  
  return textContent || title;
};

// 获取文章标签
const getArticleTags = (article: any) => {
  // 直接使用后端返回的标签列表
  return article.tags || [];
};


// 新接口已包含所有信息，无需预加载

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

// 按内容搜索
const handleContentSearch = async () => {
  if (!searchKeyword.value.trim()) {
    resetSearch();
    return;
  }
  console.log('开始内容搜索:', searchKeyword.value);
  selectedSearchType.value = 'content';
  pageNum.value = 1;
  await searchByContent(searchKeyword.value);
};


// 获取作者头像
const getAuthorAvatar = (userName: string): string => {
  if (authorAvatarCache.has(userName)) {
    return authorAvatarCache.get(userName)!;
  }
  
  // 如果正在加载，返回默认头像
  if (avatarLoadingStates.get(userName)) {
    return 'https://via.placeholder.com/40x40/1890ff/ffffff?text=' + userName.charAt(0).toUpperCase();
  }
  
  // 标记为正在加载
  avatarLoadingStates.set(userName, true);
  
  // 异步加载真实头像
  loadAuthorAvatar(userName);
  
  return 'https://via.placeholder.com/40x40/1890ff/ffffff?text=' + userName.charAt(0).toUpperCase();
};

// 异步加载作者头像
const loadAuthorAvatar = async (userName: string) => {
  try {
    const res = await getUserPhoto(userName);
    if (res.data instanceof Blob) {
      const avatarUrl = URL.createObjectURL(res.data);
      authorAvatarCache.set(userName, avatarUrl);
      // 触发响应式更新
      statsData.value = { ...statsData.value };
    }
  } catch (error) {
    console.error('加载作者头像失败:', error);
  } finally {
    // 标记加载完成
    avatarLoadingStates.set(userName, false);
  }
};

// 头像加载失败处理
const handleAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = 'https://via.placeholder.com/40x40/1890ff/ffffff?text=' + img.alt.charAt(0).toUpperCase();
};

// 按内容搜索
const searchByContent = async (content: string) => {
  try {
    console.log('按内容搜索:', content);
    const res = await searchArticlesByContent(content);
    console.log('内容搜索API响应:', res.data);
    
    if (res.data.code === 200) {
      articles.value = res.data.data || [];
      total.value = res.data.data ? res.data.data.length : 0;
      isSearching.value = true;
      pageNum.value = 1;
      console.log('内容搜索结果:', articles.value);
    }
  } catch (error) {
    console.error('按内容搜索失败:', error);
  }
};

// 按作者搜索
const searchByAuthor = async (authorName: string) => {
  try {
    console.log('按作者搜索:', authorName);
    const res = await searchArticlesByAuthor(authorName);
    console.log('作者搜索API响应:', res.data);
    
    if (res.data.code === 200) {
      articles.value = res.data.data || [];
      total.value = res.data.data ? res.data.data.length : 0;
      isSearching.value = true;
      pageNum.value = 1;
      console.log('作者搜索结果:', articles.value);
    }
  } catch (error) {
    console.error('按作者搜索失败:', error);
  }
};

// 按标签搜索
const searchByTag = async (tagId: number) => {
  try {
    console.log('按标签搜索:', tagId);
    const res = await searchArticlesByTagId(tagId);
    console.log('标签搜索API响应:', res.data);
    
    if (res.data.code === 200) {
      // 新的标签搜索API返回完整的数据格式，直接使用
      articles.value = res.data.data || [];
      total.value = res.data.data ? res.data.data.length : 0;
      isSearching.value = true;
      pageNum.value = 1;
      console.log('标签搜索结果:', articles.value);
    }
  } catch (error) {
    console.error('按标签搜索失败:', error);
  }
};

const searchPlaceholder = computed(() => {
  switch (selectedSearchType.value) {
    case 'title':
      return '请输入文章标题关键词';
    case 'content':
      return '请输入文章内容关键词';
    case 'author':
      return '请输入作者名称关键词';
    default:
      return '请输入搜索关键词';
  }
});

async function fetchArticles(isSearchMode = false) {
  try {
    let res;
    if (isSearchMode && searchKeyword.value) {
      isSearching.value = true;
      console.log('调用搜索API:', searchKeyword.value, selectedSearchType.value);
      res = await searchArticles(searchKeyword.value, selectedSearchType.value);
    } else {
      isSearching.value = false;
      res = await getArticleList(pageNum.value, pageSize.value);
    }

    const responseData = res.data;
    console.log('API 响应:', responseData);

    if (responseData.code === 200) {
      if (isSearchMode && searchKeyword.value) {
        // 搜索模式：后端直接返回文章数组，需要转换为模板期望的格式
        const searchResults = (responseData as SearchArticlesRes).data || [];
        articles.value = searchResults.map(article => ({
          articleInfo: {
            articleId: article.articleId,
            userId: article.userId,
            title: article.title,
            editorType: article.editorType,
            state: article.state,
            viewCount: article.viewCount,
            author: article.author
          },
          summary: article.title, // 使用标题作为摘要
          tags: [], // 搜索API没有返回标签，设为空数组
          coverImage: '', // 搜索API没有返回封面图，设为空字符串
          viewCount: article.viewCount
        }));
        total.value = articles.value.length;
        console.log('搜索结果:', articles.value);
      } else {
        // 普通模式：使用分页数据
        articles.value = (responseData as any).data.list || [];
        total.value = (responseData as any).data.total || 0;
      }
      
      // 新接口已经包含所有需要的信息，无需预加载详情
    } else {
      console.error('API 错误:', responseData.message);
      // 清空结果
      articles.value = [];
      total.value = 0;
      alert(responseData.message || '获取文章列表失败');
    }
  } catch (e) {
    console.error('获取文章失败', e);    
    // 清空结果
    articles.value = [];
    total.value = 0;
    alert('网络错误');
  }
}

const handleSearch = () => {
  if (!searchKeyword.value.trim()) { 
    resetSearch();
    return;
  }
  pageNum.value = 1;
  fetchArticles(true);
};

const resetSearch = () => {
  searchKeyword.value = '';
  selectedSearchType.value = 'title'; 
  isSearching.value = false;
  pageNum.value = 1;
  fetchArticles();
};

function goToDetail(id: number) {
  router.push(`/articles/${id}`);
}

function goToPublish() {
  router.push('/publish');
}

const pagination = computed(() => ({
  total: total.value,
  current: pageNum.value,
  pageSize: pageSize.value,
  showSizeChanger: false,
  onChange: (page: number) => {
    pageNum.value = page;
    fetchArticles();
  },
}));

watch(searchKeyword, (newValue) => {
  if (newValue === '' && isSearching.value) {
    resetSearch();
  }
});
watch(selectedSearchType, (newType, oldType) => {
  if (searchKeyword.value && isSearching.value) {
      
      handleSearch();
  } else if (!searchKeyword.value && oldType !== newType) {
      fetchArticles();
  }
});


// 监听路由参数变化，支持从其他页面跳转过来进行搜索
watch(() => route.query, (newQuery) => {
  if (newQuery.searchType && newQuery.searchKeyword) {
    const searchType = newQuery.searchType as string;
    const keyword = newQuery.searchKeyword as string;
    
    if (searchType === 'author') {
      searchByAuthor(keyword);
    } else if (searchType === 'tag') {
      const tagId = newQuery.tagId ? parseInt(newQuery.tagId as string) : undefined;
      if (tagId) {
        searchByTag(tagId);
      }
    } else if (searchType === 'content') {
      searchKeyword.value = keyword;
      handleContentSearch();
    }
  }
}, { immediate: true });

onMounted(() => {
  // 如果URL中没有搜索参数，则正常加载文章列表
  if (!route.query.searchType) {
    fetchArticles();
  }
  fetchStats();
});
</script>

<style scoped>
/* 页面整体布局 */
.article-list-page {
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


/* 热门文章 */

.hot-article-item {
  padding: 12px 0;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-bottom: 1px solid #f0f2f5;
  border-radius: 8px;
  margin: 0 -8px;
  padding: 12px 8px;
}

.hot-article-item:hover {
  background: rgba(24, 144, 255, 0.05);
  transform: translateX(4px);
  border-radius: 8px;
}

.hot-article-item:last-child {
  border-bottom: none;
}

.hot-article-item .article-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hot-article-item .article-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

/* 热门作者 */

.hot-author-item {
  display: flex;
  align-items: center;
  padding: 12px 8px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-bottom: 1px solid #f0f2f5;
  border-radius: 8px;
  margin: 0 -8px;
}

.hot-author-item:hover {
  background: rgba(24, 144, 255, 0.05);
  transform: translateX(4px);
  border-radius: 8px;
}

.hot-author-item:last-child {
  border-bottom: none;
}

.author-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 12px;
  border: 2px solid #f0f2f5;
}

.author-info {
  flex: 1;
}

.author-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.author-official {
  font-size: 12px;
  color: #ff6b6b;
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
}

.official-icon {
  font-size: 12px;
}

/* 热门标签 */
.hot-tags {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  grid-template-rows: repeat(2, 28px); /* 明确指定两行，每行28px高度 */
  min-height: 64px; /* 确保容器有足够高度：2行 × 28px + 1个gap × 8px = 64px */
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

/* 主容器 */
.article-list-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0;
  position: relative;
  z-index: 1;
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

.publish-button {
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  padding: 0 20px;
  border-radius: 20px;
  background: #1890ff;
  border: none;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
  transition: all 0.3s ease;
}

.publish-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
  background: #40a9ff;
}

/* 搜索区域 */
.search-section {
  margin-bottom: 24px;
}

.search-container {
  display: flex;
  gap: 12px; 
  align-items: center;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.search-type-select {
  width: 160px;
  border-radius: 8px;
}

.search-input {
  flex: 1;
  border-radius: 8px;
}

.search-input :deep(.ant-input) {
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  height: 36px;
}

.search-input :deep(.ant-input:focus) {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.search-input :deep(.ant-input-search-button) {
  border-radius: 0 8px 8px 0;
  background: #1890ff;
  border: none;
  height: 36px;
}

.reset-button {
  height: 36px;
  border-radius: 8px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  color: #6c757d;
  font-weight: 500;
  transition: all 0.3s ease;
  font-size: 13px;
}

.reset-button:hover {
  background: #e9ecef;
  border-color: #dee2e6;
  color: #495057;
  transform: translateY(-1px);
}

/* 文章网格布局 */
.articles-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px;
  margin-bottom: 32px;
}

/* 文章卡片 */
.article-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
}

.article-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  background: rgba(255, 255, 255, 0.98);
  border-color: rgba(102, 126, 234, 0.3);
}

.article-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #1890ff;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 2;
}

.article-card:hover::before {
  opacity: 1;
}

/* 文章图片区域 */
.article-image {
  position: relative;
  height: 200px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 20px 20px 0 0;
}

.cover-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20px 20px 0 0;
  overflow: hidden;
}

.cover-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 20px 20px 0 0;
}

.text-cover {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1976d2;
  text-align: center;
  padding: 20px;
  border: none;
  border-radius: 20px 20px 0 0;
  position: relative;
  overflow: hidden;
}

.cover-text {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  text-shadow: 0 1px 2px rgba(25, 118, 210, 0.2);
  word-break: break-word;
  letter-spacing: 0.5px;
  text-align: center;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #1976d2;
  position: relative;
  z-index: 1;
}

.image-placeholder {
  font-size: 48px;
  color: #1890ff;
  opacity: 0.7;
}

.article-tags {
  position: absolute;
  top: 15px;
  right: 15px;
  display: flex;
  flex-direction: row;
  gap: 6px;
  max-width: 200px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.article-tag {
  background: rgba(240, 248, 255, 0.95);
  color: #1890ff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 3px;
  backdrop-filter: blur(10px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  border: 1px solid rgba(214, 228, 255, 0.8);
  box-shadow: 0 1px 3px rgba(24, 144, 255, 0.2);
  transition: all 0.3s ease;
}

.article-tag:hover {
  background: rgba(230, 247, 255, 0.95);
  color: #0050b3;
  border-color: rgba(145, 213, 255, 0.8);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
}

/* 文章内容区域 */
.article-content {
  padding: 25px;
}

.article-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 16px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  letter-spacing: -0.01em;
}

.article-excerpt {
  color: #6c757d;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 20px 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1890ff;
  font-weight: 500;
  font-size: 14px;
}

.author-avatar-small {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e9ecef;
  flex-shrink: 0;
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  line-height: 1.2;
}

.author-official {
  background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  line-height: 1.2;
}

.article-stats {
  display: flex;
  gap: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #6c757d;
  font-size: 13px;
}

/* 文章操作区域 */
.article-actions {
  padding: 0 25px 25px;
}

.read-more-btn {
  width: 100%;
  height: 40px;
  border-radius: 10px;
  background: #1890ff;
  color: white;
  font-weight: 600;
  border: none;
  transition: all 0.3s ease;
}

.read-more-btn:hover {
  background: #40a9ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

/* 分页容器 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 40px;
  padding: 24px 0;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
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
  .articles-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .articles-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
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
  
  .articles-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .article-card {
    margin: 0;
  }
}

@media (max-width: 480px) {
  .main-title {
    font-size: 1.6rem;
  }
  
  .subtitle {
    font-size: 0.9rem;
  }
  
  .article-content {
    padding: 20px;
  }
  
  .article-actions {
    padding: 0 20px 20px;
  }
  
  .sidebar {
    width: 280px;
  }
}
</style>