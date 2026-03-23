<template>
  <div class="problem-detail-content-wrapper">
    <a-spin :spinning="loading">
      <div v-if="problem" class="problem-content-card">
        <h1 class="problem-title">{{ problem.title }}</h1>
        <div class="problem-meta-info">
          <a-tag :color="getDifficultyColor(problem.difficulty)">{{ problem.difficulty }}</a-tag>
          <span class="category">分类: {{ problem.category }}</span>
          <span class="time-limit">时间限制: {{ problem.timeLimit }}ms</span>
          <span class="memory-limit">内存限制: {{ problem.memoryLimit }}MB</span>
          <a-button type="primary" @click="goBack">返回</a-button>
        </div>

        <a-divider orientation="left">题目描述</a-divider>
        <div class="problem-description" v-html="renderedDescription"></div>

        <a-divider orientation="left">样例</a-divider>
        <div v-if="sampleTestCases.length > 0" class="sample-test-cases">
          <div v-for="(sample, index) in sampleTestCases" :key="sample.id" class="sample-case-item">
            <h3>样例 {{ index + 1 }}</h3>
            <div class="input-output-pair">
              <div class="code-block-wrapper">
                <p class="code-title">输入</p>
                <pre class="code-content">{{ sample.inputData }}</pre>
              </div>
              <div class="code-block-wrapper">
                <p class="code-title">输出</p>
                <pre class="code-content">{{ sample.expectedOutput }}</pre>
              </div>
            </div>
          </div>
        </div>
        <a-empty v-else description="暂无样例测试用例" class="empty-description-black" />

        <a-divider />
        <div class="submit-button-container">
          <a-button type="primary" size="large" @click="goToSubmitPage">
            提交代码
          </a-button>
        </div>

      </div>
      <a-empty v-else-if="!loading" description="题目不存在或加载失败" class="empty-description-black" />
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router'; 
import { message } from 'ant-design-vue';
import { marked } from 'marked';

import {
  getProblemById,
  getSampleTestCasesByProblemId,
  type GetProblemByIdRes,
  type GetSampleTestCasesByProblemIdRes,
} from '@/api/problems'; 
import type { AxiosResponse } from 'axios';

type ProblemDetail = GetProblemByIdRes['data'];
type SampleTestCase = GetSampleTestCasesByProblemIdRes['data'][0];

const route = useRoute();
const router = useRouter(); 
const problem = ref<ProblemDetail | null>(null);
const sampleTestCases = ref<SampleTestCase[]>([]);
const loading = ref(true);

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case '简单': return 'green';
    case '中等': return 'orange';
    case '困难': return 'red';
    default: return 'default';
  }
};

const renderedDescription = computed(() => {
  if (problem.value && problem.value.description) {
    return marked.parse(problem.value.description);
  }
  return '';
});
function goBack() {
  router.go(-1); 
}
async function fetchProblemDetail(id: number) {
  try {
    const res: AxiosResponse<GetProblemByIdRes> = await getProblemById(id);
    if (res.data && res.data.code === 200) {
      problem.value = res.data.data;
    } else {
      message.error(res.data.message || '获取题目详情失败');
      problem.value = null;
    }
  } catch (e: any) {
    console.error('获取题目详情失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
    problem.value = null;
  }
}

async function fetchSampleTestCases(problemId: number) {
  try {
    const res: AxiosResponse<GetSampleTestCasesByProblemIdRes> = await getSampleTestCasesByProblemId(problemId);
    if (res.data && res.data.code === 200) {
      sampleTestCases.value = res.data.data;
    } else {
      message.warn(res.data.message || '获取样例测试用例失败');
      sampleTestCases.value = [];
    }
  } catch (e: any) {
    console.error('获取样例测试用例失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，请稍后再试');
    sampleTestCases.value = [];
  }
}

// 跳转到提交页面
const goToSubmitPage = () => {
  if (problem.value) {
    router.push({
      name: 'ProblemSubmit',
      params: { id: problem.value.id }, 
    });
  } else {
    message.warn('题目信息未加载，无法提交代码。');
  }
};

onMounted(async () => {
  loading.value = true;
  const problemId = Number(route.params.id);

  if (isNaN(problemId)) {
    message.error('无效的题目ID');
    loading.value = false;
    return;
  }

  await fetchProblemDetail(problemId);
  if (problem.value) {
    await fetchSampleTestCases(problemId);
  }
  loading.value = false;
});
</script>

<style scoped>
.problem-detail-content-wrapper {
  display: flex;
  justify-content: center;
  padding: 24px;
  min-height: calc(100vh - 100px);
}

.problem-content-card {
  width: 900px; 
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.problem-title {
  font-size: 32px;
  font-weight: 700;
  color: #222;
  margin-bottom: 20px;
  text-align: center;
}

.problem-meta-info {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-bottom: 30px;
  font-size: 15px;
  color: #666;
  flex-wrap: wrap;
}

.problem-meta-info .ant-tag {
  font-size: 14px;
  padding: 4px 10px;
}

.category, .time-limit, .memory-limit {
  white-space: nowrap;
}

.ant-divider {
  margin: 30px 0 !important;
  font-size: 18px;
  color: #333;
}

.problem-description {
  min-height: 100px;
  line-height: 1.8;
  font-size: 16px;
  color: #333;
  padding: 15px;
  background-color: #f8f8f8;
  border-radius: 8px;
  border: 1px solid #eee;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.05);
}

.problem-description >>> h1,
.problem-description >>> h2,
.problem-description >>> h3,
.problem-description >>> h4,
.problem-description >>> h5,
.problem-description >>> h6 {
  color: #2c3e50;
  margin-top: 1em;
  margin-bottom: 0.5em;
  line-height: 1.2;
}

.problem-description >>> p {
  margin-bottom: 1em;
}

.problem-description >>> pre {
  background-color: #e6e6e6;
  border: 1px solid #ccc;
  padding: 1em;
  border-radius: 4px;
  overflow-x: auto;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  color: #333;
}

.problem-description >>> code {
  background-color: #d9d9d9;
  padding: 0.2em 0.4em;
  border-radius: 3px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  font-size: 0.9em;
  color: #333;
}

.problem-description >>> ul,
.problem-description >>> ol {
  margin-left: 20px;
  margin-bottom: 1em;
}

.problem-description >>> li {
  margin-bottom: 0.5em;
}

.problem-description >>> blockquote {
  border-left: 4px solid #ccc;
  padding: 0 1em;
  color: #666;
  margin: 1em 0;
}

.sample-test-cases {
  margin-top: 20px;
}

.sample-case-item {
  margin-bottom: 30px;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.sample-case-item h3 {
  font-size: 20px;
  color: #333;
  margin-top: 0;
  margin-bottom: 15px;
  border-bottom: 1px dashed #e0e0e0;
  padding-bottom: 10px;
}

.input-output-pair {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.code-block-wrapper {
  flex: 1;
  min-width: 300px;
  display: flex;
  flex-direction: column;
}

.code-title {
  font-size: 16px;
  color: #555;
  margin-top: 0;
  margin-bottom: 8px;
  font-weight: bold;
}

.code-content {
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  padding: 15px;
  border-radius: 6px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  font-size: 14px;
  white-space: pre-wrap;
  word-break: break-all;
  overflow-x: auto;
  max-height: 200px;
  flex-grow: 1;
  color: #000;
}

.empty-description-black >>> .ant-empty-description {
  color: #000;
}

.submit-button-container {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}
</style>