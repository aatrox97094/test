<template>
  <div class="submission-detail-container">
    <a-page-header
      :title="submission ? `提交 #${submission.id} 详情` : '提交详情'"
      @back="goBack"
      class="page-header"
    >
      <template #extra>
        <a-button type="primary" @click="goBack">返回</a-button>
      </template>
    </a-page-header>

    <a-spin :spinning="loading">
      <a-card v-if="submission" class="detail-card">
        <a-descriptions bordered :column="{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }">
          <a-descriptions-item label="提交ID">{{ submission.id }}</a-descriptions-item>
          <a-descriptions-item label="题目ID">{{ submission.problemId }}</a-descriptions-item>
          <a-descriptions-item label="题目名称">
            <a-button type="link" @click="goToProblem(submission.problemId)">
              {{ problemTitle || '加载中...' }} </a-button>
          </a-descriptions-item>
          <a-descriptions-item label="提交语言">{{ submission.language?.toUpperCase() }}</a-descriptions-item>
          <a-descriptions-item label="提交时间">{{ formatDateTime(submission.submittedTime) }}</a-descriptions-item>
          <a-descriptions-item label="评测状态">
            <a-tag :color="getStatusColor(submission.status)">{{ submission.status }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="通过用例数">{{ submission.passedCases }} / {{ submission.totalCases }}</a-descriptions-item>
          <a-descriptions-item label="执行时间" v-if="submission.executionTime !== undefined && submission.executionTime !== null && submission.executionTime >= 0">{{ submission.executionTime }} ms</a-descriptions-item>
          <a-descriptions-item label="内存使用" v-if="submission.memoryUsed !== undefined && submission.memoryUsed !== null && submission.memoryUsed >= 0">{{ submission.memoryUsed }} MB</a-descriptions-item>
        </a-descriptions>

        <a-divider />

        <h3>提交代码</h3>
        <pre class="code-block" v-highlightjs><code :class="`language-${submission.language?.toLowerCase()}`">{{ submission.code }}</code></pre>

        <a-divider v-if="submission.errorMessage && submission.errorMessage.trim() !== ''" />

        <h3 v-if="submission.errorMessage && submission.errorMessage.trim() !== ''" style="color: #cf1322;">错误信息</h3>
        <a-alert
          v-if="submission.errorMessage && submission.errorMessage.trim() !== ''"
          message="评测错误"
          :description="submission.errorMessage"
          type="error"
          show-icon
          class="error-alert"
        />

        <!-- 智能助手模块 - 只在未通过时显示 -->
        <div v-if="submission && submission.status !== '通过' && submission.status !== 'Accepted' && submission.errorMessage && submission.errorMessage.trim() !== ''" class="ai-assistant-section">
          <a-divider />
          
          <div class="ai-assistant-header">
            <h3 class="ai-title">
              <RobotOutlined class="ai-icon" />
              智能助手分析
            </h3>
            <a-button 
              type="primary" 
              @click="getAIAnalysis" 
              :loading="aiLoading"
              class="ai-analyze-btn"
            >
              <template #icon><BulbOutlined /></template>
              {{ aiAnalysis ? '重新分析' : '获取AI分析' }}
            </a-button>
          </div>

          <a-spin :spinning="aiLoading" class="ai-content">
            <!-- 流式输出显示 -->
            <div v-if="aiStreaming" class="ai-streaming">
              <div class="streaming-content">
                <div class="streaming-text" v-html="renderedStreamingText"></div>
              </div>
            </div>

            <!-- 最终分析结果 -->
            <div v-else-if="aiAnalysis && renderedAnalysis" class="ai-analysis">
              <!-- 错误分析 -->
              <div class="analysis-section">
                <h4 class="section-title">
                  <ExclamationCircleOutlined class="section-icon" />
                  错误分析
                </h4>
                <div class="section-content markdown-content" v-html="renderedAnalysis.analysis"></div>
              </div>

              <!-- 改进建议 -->
              <div v-if="aiAnalysis.suggestions.length > 0" class="analysis-section">
                <h4 class="section-title">
                  <ToolOutlined class="section-icon" />
                  改进建议
                </h4>
                <div class="section-content markdown-content">
                  <div v-for="(suggestion, index) in renderedAnalysis.suggestions" :key="index" class="suggestion-item" v-html="suggestion"></div>
                </div>
              </div>

              <!-- 代码审查 -->
              <div v-if="aiAnalysis.codeReview" class="analysis-section">
                <h4 class="section-title">
                  <FileSearchOutlined class="section-icon" />
                  代码审查
                </h4>
                <div class="section-content markdown-content" v-html="renderedAnalysis.codeReview"></div>
              </div>

              <!-- 优化建议 -->
              <div v-if="aiAnalysis.optimizationTips.length > 0" class="analysis-section">
                <h4 class="section-title">
                  <RocketOutlined class="section-icon" />
                  优化建议
                </h4>
                <div class="section-content markdown-content">
                  <div v-for="(tip, index) in renderedAnalysis.optimizationTips" :key="index" class="optimization-item" v-html="tip"></div>
                </div>
              </div>
            </div>

            <div v-else-if="!aiLoading" class="ai-placeholder">
              <RobotOutlined class="placeholder-icon" />
              <p>点击"获取AI分析"按钮，让智能助手帮您分析代码问题</p>
            </div>
          </a-spin>
        </div>

      </a-card>
      <a-empty v-else-if="!loading" description="未找到提交详情或加载失败" />
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
// 导入实际的 API 方法
import { getSubmissionById, getProblemById, type GetSubmissionByIdRes, type GetProblemByIdRes } from '@/api/problems'; 
import { getAIAssistantAnalysisStream, type AIAssistantResponse } from '@/api/ai';
import { 
  RobotOutlined, BulbOutlined, ExclamationCircleOutlined, 
  ToolOutlined, FileSearchOutlined, RocketOutlined 
} from '@ant-design/icons-vue';
import { marked } from 'marked';
import 'highlight.js/styles/atom-one-dark.css'; 
import 'highlight.js/lib/common'; // 导入所有语言或者只导入需要的语言

// 定义提交详情的类型，与你的后端 GetSubmissionByIdRes.data 结构保持一致
interface SubmissionDetail {
  id: number;
  problemId: number;
  userId: number;
  code: string;
  language: string;
  status: string;
  executionTime?: number; // 注意：后端返回可能是 number，但是否总有值要看具体逻辑
  memoryUsed?: number;   // 注意：后端返回可能是 number，但是否总有值要看具体逻辑
  passedCases: number;
  totalCases: number;
  errorMessage: string; // 根据你的 API 定义，这里是 string
  submittedTime: Record<string, unknown> | string; // 后端是 Record<string, unknown>，但通常时间字符串也可以直接传入 Date 构造函数
}

const route = useRoute();
const router = useRouter();

const submission = ref<SubmissionDetail | null>(null);
const problemTitle = ref<string | null>(null); // 用于存储题目名称
const problemDescription = ref<string>(''); // 用于存储题目描述
const loading = ref(true);

// AI助手相关状态
const aiLoading = ref(false);
const aiAnalysis = ref<AIAssistantResponse | null>(null);
const aiStreamingText = ref('');
const aiStreaming = ref(false);

// 配置marked
marked.setOptions({
  highlight: function(code: string, lang: string) {
    const hljs = require('highlight.js');
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  breaks: true,
  gfm: true
});

// 计算属性：渲染Markdown
const renderedStreamingText = computed(() => {
  if (!aiStreamingText.value) return '';
  return marked(aiStreamingText.value);
});

const renderedAnalysis = computed(() => {
  if (!aiAnalysis.value) return null;
  return {
    analysis: marked(aiAnalysis.value.analysis),
    suggestions: aiAnalysis.value.suggestions.map(s => marked(s)),
    codeReview: marked(aiAnalysis.value.codeReview),
    optimizationTips: aiAnalysis.value.optimizationTips.map(t => marked(t))
  };
});

onMounted(() => {
  const submissionId = route.params.id;
  if (submissionId) {
    fetchSubmissionDetail(Number(submissionId));
  } else {
    message.error('提交ID缺失！');
    goBack();
  }
});

async function fetchSubmissionDetail(submissionId: number) {
  loading.value = true;
  try {
    // 1. 获取提交详情
    const submissionRes = await getSubmissionById(submissionId);
    
    if (submissionRes.data && submissionRes.data.code === 200 && submissionRes.data.data) {
      submission.value = submissionRes.data.data as SubmissionDetail; // 强制类型转换

      // 2. 根据 problemId 获取题目名称和描述
      const problemId = submission.value.problemId;
      try {
        const problemRes = await getProblemById(problemId);
        if (problemRes.data && problemRes.data.code === 200 && problemRes.data.data) {
          problemTitle.value = problemRes.data.data.title;
          problemDescription.value = problemRes.data.data.description || '';
        } else {
          console.warn(`无法获取题目 ${problemId} 的名称: ${problemRes.data.message}`);
          problemTitle.value = `问题 ${problemId}`; // 失败时显示默认名称
          problemDescription.value = '';
        }
      } catch (problemError) {
        console.error(`获取题目 ${problemId} 详情失败:`, problemError);
        problemTitle.value = `问题 ${problemId}`; // 失败时显示默认名称
        problemDescription.value = '';
      }

      message.success('提交详情加载成功！');
    } else {
      message.error(submissionRes.data.message || '未找到该提交记录或获取失败！');
      submission.value = null;
    }
  } catch (error: any) {
    console.error('获取提交详情失败:', error);
    message.error(error.response?.data?.message || error.message || '网络错误，无法加载提交详情！');
    submission.value = null;
  } finally {
    loading.value = false;
  }
}

const goBack = () => {
  router.back(); // 返回上一页
};

const goToProblem = (problemId: number) => {
  router.push(`/problems/${problemId}`); // 假设题目详情页的路由是 /problem/:id
};

// AI助手分析方法（流式输出）
const getAIAnalysis = async () => {
  if (!submission.value) {
    message.error('提交信息不完整，无法进行分析');
    return;
  }

  aiLoading.value = true;
  aiStreaming.value = true;
  aiStreamingText.value = '';
  aiAnalysis.value = null;

  try {
    const requestData = {
      problemTitle: problemTitle.value || `题目 ${submission.value.problemId}`,
      problemDescription: problemDescription.value,
      userCode: submission.value.code,
      language: submission.value.language,
      errorMessage: submission.value.errorMessage,
      status: submission.value.status,
      passedCases: submission.value.passedCases,
      totalCases: submission.value.totalCases,
      executionTime: submission.value.executionTime,
      memoryUsed: submission.value.memoryUsed
    };

    // 使用流式输出
    for await (const chunk of getAIAssistantAnalysisStream(requestData)) {
      aiStreamingText.value += chunk;
    }

    // 流式输出完成后，解析最终结果
    const finalAnalysis = parseAIResponse(aiStreamingText.value);
    aiAnalysis.value = finalAnalysis;
    message.success('AI分析完成！');
  } catch (error: any) {
    console.error('AI分析失败:', error);
    message.error(error.message || 'AI分析失败，请稍后再试');
  } finally {
    aiLoading.value = false;
    aiStreaming.value = false;
  }
};

// 解析AI响应的辅助函数
const parseAIResponse = (response: string): AIAssistantResponse => {
  // 使用正则表达式分割不同部分
  const analysisMatch = response.match(/## 错误分析\s*\n([\s\S]*?)(?=## |$)/);
  const suggestionsMatch = response.match(/## 改进建议\s*\n([\s\S]*?)(?=## |$)/);
  const codeReviewMatch = response.match(/## 代码审查\s*\n([\s\S]*?)(?=## |$)/);
  const optimizationMatch = response.match(/## 优化建议\s*\n([\s\S]*?)(?=## |$)/);
  
  const analysis = analysisMatch ? analysisMatch[1].trim() : '';
  const codeReview = codeReviewMatch ? codeReviewMatch[1].trim() : '';
  
  // 处理列表项
  const suggestions = suggestionsMatch 
    ? suggestionsMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && (line.startsWith('-') || line.startsWith('*') || line.startsWith('•')))
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(s => s)
    : [];
    
  const optimizationTips = optimizationMatch 
    ? optimizationMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && (line.startsWith('-') || line.startsWith('*') || line.startsWith('•')))
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(t => t)
    : [];
  
  return {
    analysis,
    suggestions,
    codeReview,
    optimizationTips
  };
};

// 根据评测状态获取颜色 (与用户资料页保持一致)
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

// 格式化时间函数 (与用户资料页保持一致)
const formatDateTime = (timeObj: Record<string, unknown> | string): string => {
  if (Array.isArray(timeObj) && timeObj.length >= 6) {
    const [year, month, day, hour, minute, second] = timeObj as number[];
    // Month is 0-indexed in JavaScript Date object
    const date = new Date(year, month - 1, day, hour, minute, second); 
    return date.toLocaleString();
  }

  if (typeof timeObj === 'string') {
    try {
      const date = new Date(timeObj);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString();
      }
    } catch (e) {
      // ignore
    }
  }
  return 'N/A';
};
</script>

<style scoped>
.submission-detail-container {
  max-width: 1200px;
  margin: 30px auto;
  padding: 24px;
  background: #ffffff;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  border-radius: 12px;
}

.page-header {
  margin-bottom: 24px;
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 16px 24px;
}

.detail-card {
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.detail-card h3 {
  font-size: 20px;
  margin-bottom: 16px;
  color: #333;
}

.code-block {
  background-color: #282c34; /* Dark background for code */
  color: #abb2bf; /* Light text color */
  padding: 15px;
  border-radius: 8px;
  overflow-x: auto;
  font-family: 'Fira Code', 'JetBrains Mono', 'Consolas', monospace;
  font-size: 14px;
  line-height: 1.5;
  border: 1px solid #444;
}

.code-block code {
  display: block; /* Ensure code block takes full width */
  white-space: pre-wrap; /* Preserve whitespace and wrap long lines */
  word-wrap: break-word; /* Break long words */
}

.error-alert {
  margin-top: 16px;
  border-radius: 8px;
}

/* Ant Design Descriptions 样式调整 */
:deep(.ant-descriptions-title) {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

:deep(.ant-descriptions-item-label) {
  font-weight: bold;
  color: #666;
}
:deep(.ant-descriptions-item-content) {
  font-size: 16px;
  color: #333;
}
:deep(.ant-descriptions-item) {
  padding-bottom: 12px;
}

/* Ant Tag */
.ant-tag {
  font-size: 14px;
  padding: 4px 10px;
  border-radius: 4px;
}

/* AI助手模块样式 */
.ai-assistant-section {
  margin-top: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border: 1px solid #e0e0e0;
}

.ai-assistant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.ai-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.ai-icon {
  color: #1890ff;
  font-size: 22px;
}

.ai-analyze-btn {
  height: 40px;
  padding: 0 20px;
  border-radius: 8px;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.2);
  transition: all 0.3s ease;
}

.ai-analyze-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.ai-content {
  min-height: 200px;
}

.ai-analysis {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.analysis-section {
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #1890ff;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.section-icon {
  color: #1890ff;
  font-size: 18px;
}

.section-content {
  color: #555;
  line-height: 1.6;
}

.section-content p {
  margin: 0;
  white-space: pre-wrap;
}

.suggestion-list, .optimization-list {
  margin: 0;
  padding-left: 20px;
}

.suggestion-item, .optimization-item {
  margin-bottom: 8px;
  color: #555;
  line-height: 1.5;
}

.suggestion-item:last-child, .optimization-item:last-child {
  margin-bottom: 0;
}

.ai-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: #999;
}

.placeholder-icon {
  font-size: 48px;
  color: #d9d9d9;
  margin-bottom: 16px;
}

.ai-placeholder p {
  font-size: 16px;
  margin: 0;
}

/* 流式输出样式 */
.ai-streaming {
  margin: 16px 0;
}

.streaming-content {
  max-height: 400px;
  overflow-y: auto;
}

.streaming-text {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  word-wrap: break-word;
  border: 1px solid #e8e8e8;
  margin: 0;
  max-height: 300px;
  overflow-y: auto;
}

/* Markdown内容样式 */
.markdown-content {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
}

.markdown-content h1,
.markdown-content h2,
.markdown-content h3,
.markdown-content h4,
.markdown-content h5,
.markdown-content h6 {
  margin: 16px 0 8px 0;
  font-weight: 600;
  color: #333;
}

.markdown-content h1 { font-size: 24px; }
.markdown-content h2 { font-size: 20px; }
.markdown-content h3 { font-size: 18px; }
.markdown-content h4 { font-size: 16px; }
.markdown-content h5 { font-size: 14px; }
.markdown-content h6 { font-size: 12px; }

.markdown-content p {
  margin: 8px 0;
  line-height: 1.6;
}

.markdown-content ul,
.markdown-content ol {
  margin: 8px 0;
  padding-left: 20px;
}

.markdown-content li {
  margin: 4px 0;
  line-height: 1.5;
}

.markdown-content code {
  background: #f1f3f4;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Fira Code', 'JetBrains Mono', 'Consolas', monospace;
  font-size: 13px;
  color: #d63384;
}

.markdown-content pre {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
  overflow-x: auto;
  margin: 12px 0;
}

.markdown-content pre code {
  background: none;
  padding: 0;
  color: #333;
  font-size: 14px;
}

.markdown-content blockquote {
  border-left: 4px solid #1890ff;
  margin: 12px 0;
  padding: 8px 16px;
  background: #f8f9fa;
  color: #666;
}

.markdown-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 12px 0;
}

.markdown-content th,
.markdown-content td {
  border: 1px solid #e8e8e8;
  padding: 8px 12px;
  text-align: left;
}

.markdown-content th {
  background: #f8f9fa;
  font-weight: 600;
}

.markdown-content strong {
  font-weight: 600;
  color: #333;
}

.markdown-content em {
  font-style: italic;
  color: #666;
}

.markdown-content a {
  color: #1890ff;
  text-decoration: none;
}

.markdown-content a:hover {
  text-decoration: underline;
}

.markdown-content hr {
  border: none;
  border-top: 1px solid #e8e8e8;
  margin: 16px 0;
}


/* 响应式设计 */
@media (max-width: 768px) {
  .ai-assistant-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .ai-analyze-btn {
    width: 100%;
  }
  
  .analysis-section {
    padding: 16px;
  }
}
</style>