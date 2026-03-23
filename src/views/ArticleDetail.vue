<template>
  <div class="page-layout">
    <aside class="sidebar">
      <!-- 作者信息 -->
      <div class="author-panel" v-if="authorInfo.userName">
        <img 
          :src="authorInfo.photoUrl" 
          alt="作者头像" 
          class="avatar clickable" 
          @click="searchByAuthor(authorInfo.userName)"
        />
        <div 
          class="author-name clickable" 
          @click="searchByAuthor(authorInfo.userName)"
        >
          {{ authorInfo.userName }}
        </div>
        <div class="author-stats">
          <span>作品: {{ authorInfo.postCount }} 篇</span>
          <span>浏览: {{ authorInfo.totalViews }} 次</span>
        </div>
      </div>

      <!-- 返回上一页 -->
      <button @click="goBack" class="back-button">← 返回上一页</button>

      <!-- 文章标签 -->
      <div v-if="article && article.tags && article.tags.length" class="tags-section">
        <h3>文章标签</h3>
        <div class="tags">
          <span 
            class="tag" 
            v-for="tag in article.tags" 
            :key="tag.tagId"
            @click="searchByTag(tag.tagName, tag.tagId)"
          >
            {{ tag.tagName }}
          </span>
        </div>
      </div>

      <!-- 文章大纲 -->
      <div v-if="tocItems.length" class="toc">
        <h3>文章大纲</h3>
        <ul>
          <li
            v-for="item in tocItems"
            :key="item.id"
            :style="{ paddingLeft: (item.level - 1) * 16 + 'px' }"
          >
            <a href="javascript:;" @click="scrollToHeading(item.id)">{{ item.text }}</a>
          </li>
        </ul>
      </div>
    </aside>

    <div class="main-content">
      <div class="article-detail-container" v-if="article">
        <h1 class="title">{{ article.articleInfo.title }}</h1>
        <div class="content" v-if="renderedContent" v-html="renderedContent" @click="handleImageClick"></div>
        <div class="empty-content" v-else>
          这篇文章暂时没有内容。
        </div>
      </div>
      <div v-else class="loading">正在加载文章详情...</div>
    </div>

    <!-- 图片放大查看模态框 -->
    <div v-if="showImageModal" class="image-modal" @click="closeImageModal">
      <div class="image-modal-content" @click.stop>
        <img :src="selectedImageSrc" alt="放大查看" class="modal-image" />
        <button class="close-button" @click="closeImageModal">×</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getArticleDetail, getArticlesByUserId, type GetArticleDetailRes, type GetArticlesByUserIdRes } from '@/api/article'
import { getUserPhoto } from '@/api/user'
import { marked } from 'marked'
import type { Tokens } from 'marked'
import hljs from 'highlight.js'

// 路由与导航
const route = useRoute()
const router = useRouter()

// 文章详情
const article = ref<GetArticleDetailRes['data'] | null>(null)
// 文章大纲
const tocItems = ref<{ id: string; text: string; level: number }[]>([])
// 作者信息
const authorInfo = ref({
  userName: '',
  photoUrl: '',
  postCount: 0,
  totalViews: 0,
})

// 图片放大查看
const showImageModal = ref(false)
const selectedImageSrc = ref('')

// slug 生成
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

// marked 渲染器，用于 markdown
const customRenderer = new marked.Renderer()

// 配置代码高亮
customRenderer.code = (token: Tokens.Code): string => {
  const { text, lang } = token;
  const language = lang || 'text';
  const codeId = `code-${Math.random().toString(36).substr(2, 9)}`;
  
  if (lang && hljs.getLanguage(lang)) {
    try {
      const highlighted = hljs.highlight(text, { language: lang }).value;
      return `
        <div class="code-block-wrapper">
          <div class="code-block-header">
            <span class="code-language">${language.toUpperCase()}</span>
            <button class="copy-button" onclick="copyCode('${codeId}')" title="复制代码">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
          <pre class="code-block"><code id="${codeId}" class="hljs language-${lang}">${highlighted}</code></pre>
        </div>
      `;
    } catch (err) {
      console.error('代码高亮错误:', err);
    }
  }
  return `
    <div class="code-block-wrapper">
      <div class="code-block-header">
        <span class="code-language">${language.toUpperCase()}</span>
        <button class="copy-button" onclick="copyCode('${codeId}')" title="复制代码">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
      </div>
      <pre class="code-block"><code id="${codeId}">${text}</code></pre>
    </div>
  `;
};

customRenderer.heading = (token: Tokens.Heading): string => {
  const id = slugify(token.text)
  tocItems.value.push({ id, text: token.text, level: token.depth })
  return `<h${token.depth} id="${id}">${token.text}</h${token.depth}>\n`
}

// 渲染文章内容
const renderedContent = computed(() => {
  if (!article.value) return ''
  tocItems.value = []
  if (article.value.articleInfo.editorType === 'markdown') {
    return marked(article.value.content, {
      renderer: customRenderer,
      gfm: true,
    })
  }
  return article.value.content
})

// 获取文章详情及作者统计
async function fetchArticleDetail() {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    alert('无效的文章ID')
    return
  }
  try {
    const res = await getArticleDetail(id)
    if (res.data.code !== 200) {
      alert(res.data.message || '获取文章失败')
      return
    }
    article.value = res.data.data

    // 作者基础信息
    const author = article.value.articleInfo.author
    authorInfo.value.userName = author.userName
    // 拉取头像
    try {
      const photoRes = await getUserPhoto(author.userName)
      if (photoRes.data instanceof Blob) {
        authorInfo.value.photoUrl = URL.createObjectURL(photoRes.data)
      }
    } catch {
      authorInfo.value.photoUrl = 'https://via.placeholder.com/80'
    }

    // 拉取作者所有文章，计算发布数与总浏览量
    const listRes = await getArticlesByUserId(author.userId)
    if (listRes.data.code === 200 && Array.isArray(listRes.data.data)) {
      const all = listRes.data.data as GetArticlesByUserIdRes['data']
      const published = all.filter(a => a.state !== 1)
      authorInfo.value.postCount = published.length
      authorInfo.value.totalViews = published.reduce((sum, a) => sum + a.viewCount, 0)
    }
  } catch (err) {
    console.error(err)
    alert('网络或服务器错误')
  }
}

// 返回上一页
function goBack() {
  router.go(-1)
}

// 平滑滚动
function scrollToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

// 处理图片点击事件
function handleImageClick(event: Event) {
  const target = event.target as HTMLElement
  if (target.tagName === 'IMG') {
    selectedImageSrc.value = (target as HTMLImageElement).src
    showImageModal.value = true
  }
}

// 关闭图片模态框
function closeImageModal() {
  showImageModal.value = false
  selectedImageSrc.value = ''
}

// 按作者搜索文章
function searchByAuthor(authorName: string) {
  // 跳转到文章列表页面，并设置搜索状态
  router.push({
    path: '/articles',
    query: { 
      searchType: 'author',
      searchKeyword: authorName
    }
  })
}

// 按标签搜索文章
function searchByTag(tagName: string, tagId?: number) {
  // 跳转到文章列表页面，并设置搜索状态
  router.push({
    path: '/articles',
    query: { 
      searchType: 'tag',
      searchKeyword: tagName,
      tagId: tagId?.toString()
    }
  })
}

// 添加复制代码功能到全局
if (typeof window !== 'undefined') {
  (window as any).copyCode = (codeId: string) => {
    const codeElement = document.getElementById(codeId);
    if (codeElement) {
      const text = codeElement.textContent || '';
      navigator.clipboard.writeText(text).then(() => {
        // 显示复制成功提示
        const button = codeElement.closest('.code-block-wrapper')?.querySelector('.copy-button') as HTMLElement;
        if (button) {
          const originalText = button.innerHTML;
          button.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20,6 9,17 4,12"></polyline>
            </svg>
          `;
          button.style.color = '#34d399';
          setTimeout(() => {
            button.innerHTML = originalText;
            button.style.color = '';
          }, 2000);
        }
      }).catch(err => {
        console.error('复制失败:', err);
      });
    }
  };
}

onMounted(fetchArticleDetail)
</script>

<style scoped>
.page-layout {
  display: flex;
  max-width: 1200px;
  margin: 40px auto;
  gap: 30px;
  padding: 0 20px;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .page-layout {
    flex-direction: column;
    margin: 20px auto;
    gap: 20px;
    padding: 0 15px;
  }
  
  .sidebar {
    flex: none;
    order: 2;
  }
  
  .main-content {
    order: 1;
  }
}

.sidebar {
  flex: 0 0 250px;
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  align-self: flex-start;
}

.author-panel {
  text-align: center;
  margin-bottom: 20px;
}
.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 12px;
}

.clickable {
  cursor: pointer;
  transition: all 0.3s ease;
}

.clickable:hover {
  transform: scale(1.05);
  opacity: 0.8;
}
.author-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}
.author-stats span {
  display: block;
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.back-button {
  display: block;
  width: 100%;
  padding: 10px 0;
  background: #f0f2f5;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  margin-bottom: 20px;
  cursor: pointer;
}
.back-button:hover {
  background: #e6e6e6;
}

.toc h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 12px;
}
.toc ul {
  list-style: none;
  padding: 0;
}
.toc li {
  margin-bottom: 8px;
}
.toc a {
  text-decoration: none;
  color: #555;
  font-size: 14px;
  display: block;
  transition: color 0.3s;
}
.toc a:hover {
  color: #1890ff;
}

/* 标签区域样式 */
.tags-section {
  margin-bottom: 20px;
}

.tags-section h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 12px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  display: inline-flex;
  align-items: center;
  background: #f0f8ff;
  color: #1890ff;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #d6e4ff;
  box-shadow: 0 1px 3px rgba(24, 144, 255, 0.1);
}

.tag:hover {
  background: #e6f7ff;
  color: #0050b3;
  border-color: #91d5ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.2);
}

.main-content {
  flex: 1;
}
.article-detail-container {
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  word-wrap: break-word;
}

/* 移动端优化 */
@media (max-width: 768px) {
  .article-detail-container {
    padding: 16px;
    margin: 0;
  }
  
  .title {
    font-size: 24px;
    line-height: 1.3;
  }
  
  .content {
    font-size: 15px;
  }
}
.title {
  font-size: 32px;
  font-weight: bold;
  color: #222;
  margin-bottom: 16px;
  text-align: center;
}
.content {
  font-size: 16px;
  line-height: 1.7;
  color: #333;
  margin-bottom: 24px;
  overflow: hidden;
  word-wrap: break-word;
}

/* 文章内容中的图片样式优化 */
.content :deep(img) {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 20px auto;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.content :deep(img):hover {
  transform: scale(1.02);
}

/* 确保所有媒体元素都响应式 */
.content :deep(video),
.content :deep(iframe) {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 20px auto;
  border-radius: 8px;
}
.empty-content {
  text-align: center;
  color: #999;
  padding: 20px;
  border: 1px dashed #ccc;
  border-radius: 8px;
}
.loading {
  text-align: center;
  color: #999;
  font-size: 18px;
  padding: 50px 0;
}

/* 图片放大查看模态框样式 */
.image-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  cursor: pointer;
}

.image-modal-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
  cursor: default;
}

.modal-image {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.close-button {
  position: absolute;
  top: -40px;
  right: 0;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.close-button:hover {
  background: rgba(255, 255, 255, 1);
}

/* 代码高亮样式 */
.content :deep(.code-block-wrapper) {
  margin: 20px 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  background: #1e293b;
  border: 1px solid #334155;
}

.content :deep(.code-block-header) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(135deg, #334155 0%, #475569 100%);
  border-bottom: 1px solid #475569;
}

.content :deep(.code-language) {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.content :deep(.copy-button) {
  background: transparent;
  border: 1px solid #64748b;
  border-radius: 6px;
  padding: 6px 8px;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.content :deep(.copy-button:hover) {
  background: #475569;
  border-color: #94a3b8;
  color: #e2e8f0;
  transform: translateY(-1px);
}

.content :deep(.copy-button:active) {
  transform: translateY(0);
}

/* 代码块样式 */
.content :deep(.code-block) {
  background: #1e293b !important;
  border: none !important;
  border-radius: 0 !important;
  padding: 20px !important;
  margin: 0 !important;
  font-family: 'JetBrains Mono', 'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.6;
  overflow-x: auto;
  position: relative;
}

/* 代码高亮主题 - 现代暗色主题 */
.content :deep(.hljs) {
  background: #1e293b !important;
  color: #e2e8f0 !important;
  border-radius: 8px;
  padding: 20px !important;
}

.content :deep(.hljs-keyword) {
  color: #f472b6 !important;
  font-weight: 600;
}

.content :deep(.hljs-string) {
  color: #34d399 !important;
}

.content :deep(.hljs-comment) {
  color: #64748b !important;
  font-style: italic;
  opacity: 0.8;
}

.content :deep(.hljs-number) {
  color: #fbbf24 !important;
}

.content :deep(.hljs-function) {
  color: #60a5fa !important;
  font-weight: 500;
}

.content :deep(.hljs-variable) {
  color: #e2e8f0 !important;
}

.content :deep(.hljs-built_in) {
  color: #a78bfa !important;
}

.content :deep(.hljs-title) {
  color: #60a5fa !important;
  font-weight: 600;
}

.content :deep(.hljs-params) {
  color: #e2e8f0 !important;
}

.content :deep(.hljs-attr) {
  color: #fbbf24 !important;
}

.content :deep(.hljs-operator) {
  color: #f472b6 !important;
}

.content :deep(.hljs-punctuation) {
  color: #94a3b8 !important;
}

/* 代码块滚动条样式 */
.content :deep(pre::-webkit-scrollbar) {
  height: 8px;
}

.content :deep(pre::-webkit-scrollbar-track) {
  background: #334155;
  border-radius: 4px;
}

.content :deep(pre::-webkit-scrollbar-thumb) {
  background: #64748b;
  border-radius: 4px;
}

.content :deep(pre::-webkit-scrollbar-thumb:hover) {
  background: #94a3b8;
}

/* 行内代码样式 */
.content :deep(code:not(.hljs)) {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  padding: 3px 8px;
  border-radius: 6px;
  font-family: 'JetBrains Mono', 'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  font-weight: 500;
  color: #475569;
  border: 1px solid #d1d5db;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style>
