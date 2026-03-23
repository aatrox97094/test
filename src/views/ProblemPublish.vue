<template>
  <div class="problem-publish-container">
    <a-spin :spinning="loading">
      <a-card class="publish-card">
        <template #title>
          <div class="card-title">
            <template v-if="problemId">
              <EditOutlined style="margin-right: 8px;" /> 编辑题目
            </template>
            <template v-else>
              <PlusCircleOutlined style="margin-right: 8px;" /> 新增题目
            </template>
          </div>
        </template>
        <template #extra>
          <a-button @click="router.back()">返回</a-button>
        </template>

        <a-form :model="problemFormState" layout="vertical" ref="problemFormRef">
          <a-form-item
            label="题目标题"
            name="title"
            :rules="[{ required: true, message: '请输入题目标题!' }]"
          >
            <a-input v-model:value="problemFormState.title" placeholder="请输入题目标题" />
          </a-form-item>

          <a-form-item
            label="题目描述"
            name="description"
            :rules="[{ required: true, message: '请输入题目描述!' }]"
          >
            <md-editor v-model="problemFormState.description" :height="400" />
          </a-form-item>

          <a-row :gutter="16">
            <a-col :span="8">
              <a-form-item
                label="难度"
                name="difficulty"
                :rules="[{ required: true, message: '请选择难度!' }]"
              >
                <a-select v-model:value="problemFormState.difficulty" placeholder="选择难度">
                  <a-select-option value="简单">简单</a-select-option>
                  <a-select-option value="中等">中等</a-select-option>
                  <a-select-option value="困难">困难</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item
                label="分类"
                name="category"
                >
                <a-input v-model:value="problemFormState.category" placeholder="例如：数组, 字符串 (可选)" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item
                label="语言"
                name="language"
                :rules="[{ required: true, message: '请选择支持的语言!' }]"
              >
                <a-select v-model:value="problemFormState.language" placeholder="选择支持的语言">
                  <a-select-option value="All">所有语言 (All)</a-select-option>
                  <a-select-option value="Cpp">C++</a-select-option>
                  <a-select-option value="C">C</a-select-option>
                  <a-select-option value="Java">Java</a-select-option>
                  <a-select-option value="Python">Python</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </a-row>

          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item
                label="时间限制 (ms)"
                name="timeLimit"
                :rules="[{ required: true, type: 'number', min: 1, message: '请输入有效的时间限制!' }]"
              >
                <a-input-number v-model:value="problemFormState.timeLimit" :min="1" :max="10000" style="width: 100%;" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item
                label="内存限制 (MB)"
                name="memoryLimit"
                :rules="[{ required: true, type: 'number', min: 1, message: '请输入有效的内存限制!' }]"
              >
                <a-input-number v-model:value="problemFormState.memoryLimit" :min="1" :max="1024" style="width: 100%;" />
              </a-form-item>
            </a-col>
          </a-row>

          <a-form-item label="标签" name="tagIds">
            <a-select
              v-model:value="problemFormState.tagIds"
              mode="multiple"
              placeholder="选择相关标签"
              style="width: 100%"
              :options="tagOptions"
              :loading="tagsLoading"
              allow-clear
            ></a-select>
          </a-form-item>

          <a-form-item>
            <a-button type="primary" @click="handleSubmit" :loading="submitLoading">
              {{ problemId ? '更新题目' : '发布题目' }}
            </a-button>
          </a-form-item>
        </a-form>
      </a-card>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';

// 导入 md-editor-v3
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css'; // 导入样式

import {
  createProblem,
  updateProblem,
  getProblemById, // 用于编辑时获取题目详情
} from '@/api/problems';
import type {
  CreateProblemParams,
  UpdateProblemParams,
  // 保持这里的 GetProblemByIdRes 不变，因为它来自你的 API 文件
  GetProblemByIdRes,
} from '@/api/problems';

import { getAllTags } from '@/api/article'; // 从 article API 获取标签
import type { GetAllTagsRes } from '@/api/article';

import { PlusCircleOutlined, EditOutlined } from '@ant-design/icons-vue';

// --- 类型定义 ---

// 根据你提供的实际后端响应，增强 ProblemDetailFromApi 接口
// 增加 tags 属性，其类型为后端返回的 tag 对象的数组
interface ProblemDetailFromApi extends Omit<GetProblemByIdRes['data'], 'createdTime' | 'updatedTime'> {
  // Omit 用于排除 GetProblemByIdRes['data'] 中可能与 Record<string, unknown> 不兼容的字段
  // 然后重新定义它们或者保持原样，取决于实际需要
  createdTime: Record<string, unknown>; // 保持原样
  updatedTime: Record<string, unknown>; // 保持原样
  tags?: { // 根据你的后端响应，添加 tags 属性，它是可选的（如果 API 偶尔不返回，或者新增时没有）
    tagId: number;
    tagName: string;
  }[];
}


interface ProblemFormState {
  id?: number; // 编辑时才有
  title: string;
  description: string;
  difficulty: string;
  category: string; // 允许为空
  language: string;
  timeLimit?: number;
  memoryLimit?: number;
  tagIds: number[]; // 数组，存储选中的标签ID
}

interface TagOption {
  label: string;
  value: number;
}

// --- 响应式数据 ---
const route = useRoute();
const router = useRouter();
// problemId 可能是 string 或 number，这里统一转为 number 或 null
const problemId = computed(() => {
  const idParam = route.params.problemId;
  return idParam ? parseInt(idParam as string) : null;
});

const loading = ref(false); // 全局加载状态
const submitLoading = ref(false); // 提交按钮加载状态

const problemFormRef = ref(); // Form ref for validation
const problemFormState = reactive<ProblemFormState>({
  title: '',
  description: '',
  difficulty: '简单', // 默认值
  category: '', // 默认值为空字符串
  language: 'All', // 默认值
  timeLimit: 1000,
  memoryLimit: 100,
  tagIds: [],
});

const allTags = ref<{ tagId: number; tagName: string }[]>([]);
const tagsLoading = ref(false);
const tagOptions = computed<TagOption[]>(() => {
  return allTags.value.map(tag => ({
    label: tag.tagName,
    value: tag.tagId,
  }));
});

// --- 方法 ---

// 获取所有标签
async function fetchAllTags() {
  console.log('--- fetchAllTags 开始 ---');
  tagsLoading.value = true;
  try {
    const axiosRes = await getAllTags();
    const res = axiosRes.data;
    console.log('GetAllTags API 响应:', res);
    if (res.code === 200 && res.data) {
      allTags.value = res.data.map(tag => ({ tagId: tag.tagId, tagName: tag.tagName }));
      console.log('所有标签加载成功:', allTags.value);
    } else {
      message.error(res.message || '获取标签失败！');
      console.error('获取标签失败，响应消息:', res.message);
    }
  } catch (error: any) {
    console.error('获取标签时发生错误:', error.response?.data || error.message);
    message.error(error.response?.data?.message || '网络错误，无法加载标签！');
  } finally {
    tagsLoading.value = false;
    console.log('--- fetchAllTags 结束 ---');
  }
}

// 获取题目详情 (编辑模式下)
async function fetchProblemDetails(id: number) {
  loading.value = true;
  console.log(`--- fetchProblemDetails 开始 (题目ID: ${id}) ---`);
  try {
    const axiosRes = await getProblemById(id);
    const res = axiosRes.data;
    console.log('GetProblemById API 响应:', res);
    if (res.code === 200 && res.data) {
      // 强制类型转换为我们增强的 ProblemDetailFromApi 接口
      const problem: ProblemDetailFromApi = res.data as ProblemDetailFromApi;
      console.log('题目详情数据接收成功:', problem);

      // 填充表单数据
      Object.assign(problemFormState, {
        id: problem.id,
        title: problem.title,
        description: problem.description,
        difficulty: problem.difficulty,
        category: problem.category,
        language: problem.language,
        timeLimit: problem.timeLimit,
        memoryLimit: problem.memoryLimit,
        // 现在可以安全地访问 problem.tags 并映射 tagId
        tagIds: problem.tags ? problem.tags.map(tag => tag.tagId) : [],
      });
      console.log('problemFormState 填充后:', problemFormState);
    } else {
      message.error(res.message || '获取题目详情失败！');
      console.error('获取题目详情失败，响应消息:', res.message);
      router.back(); // 获取失败则返回
    }
  } catch (error: any) {
    console.error('获取题目详情时发生错误:', error.response?.data || error.message);
    message.error(error.response?.data?.message || '网络错误，无法加载题目详情！');
    router.back();
  } finally {
    loading.value = false;
    console.log('--- fetchProblemDetails 结束 ---');
  }
}

// 提交表单 (新增或更新)
const handleSubmit = async () => {
  console.log('--- handleSubmit 开始 ---');
  try {
    // 1. 表单验证
    console.log('开始表单验证...');
    await problemFormRef.value.validate();
    console.log('表单验证通过。');

    submitLoading.value = true;

    // 根据你提供的请求体示例 "tagIds": [1,2,3]，后端期望直接是 number[]
    // 即使 problems.ts 中定义是 Record<string, unknown>[]，这里我们也遵循实际约定。
    const tagsToSubmit = problemFormState.tagIds;
    console.log('准备提交的 tagIds:', tagsToSubmit);

    if (problemId.value) {
      // 更新题目
      console.log(`准备更新题目 (ID: ${problemId.value})...`);
      const params: UpdateProblemParams = {
        id: problemId.value,
        title: problemFormState.title,
        description: problemFormState.description,
        difficulty: problemFormState.difficulty,
        category: problemFormState.category,
        language: problemFormState.language,
        timeLimit: problemFormState.timeLimit,
        memoryLimit: problemFormState.memoryLimit,
        tagIds: tagsToSubmit as any, // 强制类型断言为 any 以绕过 TypeScript 类型检查
      };
      console.log('UpdateProblemParams:', params);
      const axiosRes = await updateProblem(problemId.value, params);
      const res = axiosRes.data;
      console.log('UpdateProblem API 响应:', res);
      if (res.code === 200 && res.data) {
        message.success('题目更新成功！');
        router.push('/manage'); // 跳转回管理页面
      } else {
        message.error(res.message || '题目更新失败！');
        console.error('更新题目失败，响应消息:', res.message);
      }
    } else {
      // 新增题目
      console.log('准备新增题目...');
      const params: CreateProblemParams = {
        title: problemFormState.title,
        description: problemFormState.description,
        difficulty: problemFormState.difficulty,
        category: problemFormState.category,
        language: problemFormState.language,
        timeLimit: problemFormState.timeLimit,
        memoryLimit: problemFormState.memoryLimit,
        tagIds: tagsToSubmit as any, // 强制类型断言为 any 以绕过 TypeScript 类型检查
      };
      console.log('CreateProblemParams:', params);
      const axiosRes = await createProblem(params);
      const res = axiosRes.data;
      console.log('CreateProblem API 响应:', res);
      if (res.code === 200 && res.data) {
        message.success('题目发布成功！');
        router.push('/manage'); // 跳转回管理页面
      } else {
        message.error(res.message || '题目发布失败！');
        console.error('发布题目失败，响应消息:', res.message);
      }
    }
  } catch (error: any) {
    console.error('题目操作时发生错误:', error);
    if (error.errorFields) {
      message.error('表单验证失败，请检查填写内容。');
    } else {
      // 捕获 Axios 错误，通常错误信息在 error.response.data.message
      message.error(error.response?.data?.message || '网络错误，操作失败！');
    }
  } finally {
    submitLoading.value = false;
    console.log('--- handleSubmit 结束 ---');
  }
};

// --- 生命周期钩子 ---
onMounted(() => {
  fetchAllTags(); // 无论新增还是编辑，都需要加载标签

  if (problemId.value) {
    console.log(`当前模式: 编辑现有题目 (ID: ${problemId.value})`);
    fetchProblemDetails(problemId.value); // 如果有 ID，则为编辑模式，加载题目详情
  } else {
    console.log('当前模式: 新增题目');
    // 新增模式，重置表单并设置默认值
    problemFormRef.value?.resetFields();
    Object.assign(problemFormState, {
      title: '',
      description: '',
      difficulty: '简单',
      category: '',
      language: 'All',
      timeLimit: 1000,
      memoryLimit: 100,
      tagIds: [],
    });
  }
});
</script>

<style scoped>
.problem-publish-container {
  padding: 24px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 64px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.publish-card {
  width: 100%;
  max-width: 1000px; /* 适当的宽度，防止过宽 */
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card-title {
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

/* 可以根据需要添加 md-editor-v3 的自定义样式 */
</style>