<template>
  <div class="problem-submit-container">
    <a-spin :spinning="loading || problemLoading">
      <div v-if="problemTitle" class="problem-submit-card">
        <h2 class="submit-title">提交代码 (题目: {{ problemTitle }})</h2>

        <a-form layout="vertical">
          <div class="language-select-container">
            <a-form-item >
            <a-select v-model:value="selectedLanguage" style="width: 200px">
              <a-select-option value="c">C</a-select-option>
              <a-select-option value="cpp">C++</a-select-option>
              <a-select-option value="python">Python</a-select-option>
              <a-select-option value="java">Java</a-select-option>
            </a-select>
            <a-button type="primary" @click="goBack">返回</a-button>
          </a-form-item>
          </div>
          
          <a-form-item label="编写代码">
            <div class="code-editor-wrapper">
              <Codemirror
                v-model="code"
                :autofocus="true"
                :indent-with-tab="true"
                :tab-size="4"
                :extensions="extensions"
                :style="{ height: '400px', 'font-size': '16px' }"
                @ready="handleCmReady"
              />
            </div>
          </a-form-item>

          <a-form-item>
            <a-button type="primary" size="large" @click="handleSubmit" :loading="isSubmitting">
              提交代码
            </a-button>
          </a-form-item>
        </a-form>

      </div>
      <a-empty v-else-if="!problemLoading" description="题目信息加载失败或不存在" class="empty-description-black" />
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { Codemirror } from 'vue-codemirror';
import type { EditorView } from '@codemirror/view';
import { basicSetup } from 'codemirror';

import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';

import { submitCode, getProblemById } from '@/api/problems';
import type { SubmitCodeRes, GetProblemByIdRes } from '@/api/problems';
import type { AxiosResponse } from 'axios';

import { useAuthStore } from '@/store/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const problemId = ref<number | null>(null);
const problemTitle = ref<string>('');
const problemLoading = ref(true);

type LanguageType = 'c' | 'cpp' | 'python' | 'java';
const selectedLanguage = ref<LanguageType>('cpp');
const code = ref<string>('');
const loading = ref(false); 
const isSubmitting = ref(false);

const extensions = computed(() => {
  const langExtensions = [];
  switch (selectedLanguage.value) {
    case 'c':
    case 'cpp':
      langExtensions.push(cpp());
      break;
    case 'python':
      langExtensions.push(python());
      break;
    case 'java':
      langExtensions.push(java());
      break;
    default:
      break;
  }
  return [basicSetup, ...langExtensions];
});

const view = ref<EditorView>();
const handleCmReady = (payload: { view: EditorView }) => {
  view.value = payload.view;
};

function goBack() {
  router.go(-1); // 返回上一页
}
const getUserId = (): number | null => {
  return authStore.user?.userId || null;
};

const getInitialCodeTemplate = (lang: LanguageType) => {
  switch (lang) {
    case 'c':
      return `#include <stdio.h>\n\nint main() {\n    // Write your C code here\n    printf("Hello, C!\\n");\n    return 0;\n}`;
    case 'cpp':
      return `#include <iostream>\n\nint main() {\n    // Write your C++ code here\n    std::cout << "Hello, C++!" << std::endl;\n    return 0;\n}`;
    case 'python':
      return `# Write your Python code here\nprint("Hello, Python!")`;
    case 'java':
      return `public class Main {\n    public static void main(String[] args) {\n        // Write your Java code here\n        System.out.println("Hello, Java!");\n    }\n}`;
    default:
      return '';
  }
};

watch(selectedLanguage, (newLang) => {
  code.value = getInitialCodeTemplate(newLang);
}, { immediate: true });

async function fetchProblemTitle(id: number) {
  problemLoading.value = true;
  try {
    const res: AxiosResponse<GetProblemByIdRes> = await getProblemById(id);
    if (res.data && res.data.code === 200 && res.data.data) {
      problemTitle.value = res.data.data.title;
    } else {
      message.error(res.data.message || '获取题目名称失败');
      problemTitle.value = '未知题目';
    }
  } catch (e: any) {
    console.error('获取题目名称失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，无法加载题目名称');
    problemTitle.value = '加载失败';
  } finally {
    problemLoading.value = false;
  }
}

async function handleSubmit() {
  if (!problemId.value) {
    message.error('题目ID缺失，无法提交。');
    return;
  }
  if (!code.value.trim()) {
    message.warn('代码不能为空。');
    return;
  }

  isSubmitting.value = true;
  try {
    const userId = getUserId();
    if (userId === null) {
      message.error('用户未登录，请先登录。');
      isSubmitting.value = false;
      router.push('/login'); // 重定向到登录页
      return;
    }

    const params = {
      problemId: problemId.value,
      userId: userId,
      code: code.value,
      language: selectedLanguage.value,
    };

    const res: AxiosResponse<SubmitCodeRes> = await submitCode(params);

    if (res.data && res.data.code === 200 && res.data.data) { 
      message.success('代码提交成功！正在评测...');
      console.log('提交结果数据：', res.data.data);
      console.log('提交的代码:', code.value);
      router.push({
        name: 'SubmissionDetail', 
        params: { id: res.data.data.id } 
      });

    } else {
      message.error(res.data.message || '代码提交失败！');
    }
  } catch (e: any) {
    console.error('代码提交失败', e);
    message.error(e.response?.data?.message || e.message || '网络错误，提交失败！');
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(async () => {
  const id = Number(route.params.id);
  if (isNaN(id)) {
    message.error('无效的题目ID，请返回重新选择题目。');
    router.back();
    return;
  }
  problemId.value = id;
  await fetchProblemTitle(id);
});
</script>

<style scoped>
.problem-submit-container {
  display: flex;
  justify-content: center;
  padding: 24px;
  min-height: calc(100vh - 100px);
}

.problem-submit-card {
  width: 900px;
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.submit-title {
  font-size: 28px;
  font-weight: 700;
  color: #222;
  margin-bottom: 20px;
  text-align: center;
}

.ant-form-item {
  margin-bottom: 20px;
}

.code-editor-wrapper {
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  overflow: hidden;
}

.cm-editor {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}


.empty-description-black >>> .ant-empty-description {
  color: #000;
}

.language-select-container {
  display: flex;               
  justify-content: center;     
  align-items: center;         
  gap: 16px;                   
  margin-bottom: 20px;         
}
</style>