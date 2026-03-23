<template>
  <div class="article-publish-container">
    <h2 class="title">{{ articleId ? '编辑文章' : '发布新文章' }}</h2>

    <a-form
      :model="formState"
      name="article_publish"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 20 }"
      @finish="onFinish"
      @finishFailed="onFinishFailed"
      class="publish-form"
    >
      <a-form-item
        label="文章标题"
        name="title"
        :rules="[{ required: true, message: '请输入文章标题!' }]"
      >
        <a-input v-model:value="formState.title" placeholder="请输入文章标题" />
      </a-form-item>

      <a-form-item label="编辑器类型" name="editorType">
        <a-radio-group v-model:value="formState.editorType" @change="handleEditorTypeChange">
          <a-radio value="markdown">Markdown</a-radio>
          <a-radio value="rich_text">富文本</a-radio>
        </a-radio-group>
      </a-form-item>

      <a-form-item
        v-if="formState.editorType === 'markdown'"
        label="文章内容"
        name="content"
        :rules="[{ required: true, message: '请输入文章内容!' }]"
      >
        <md-editor v-model="formState.content" preview-theme="github" :footers="['markdownTotal', '=', 0]" />
        
      </a-form-item>

      <a-form-item
        v-else-if="formState.editorType === 'rich_text'"
        label="文章内容"
        name="content"
        :rules="[{ required: true, message: '请输入文章内容!' }]"
      >
        <Editor
          v-if="formState.editorType === 'rich_text'"
          api-key="39b208264445ea30567bb258d0905d7bbe9f27a020ba4d05766536e68c2c6c13"
          :init="tinymceInit"
          v-model="formState.content"
          class="rich-text-editor"
          tinymce-script-src="/tinymce/tinymce.min.js"
        />
      </a-form-item>

      <a-form-item label="标签" name="tagIds">
        <a-space direction="vertical" style="width: 100%;">
          <a-row :gutter="[16, 16]" align="middle">
            <a-col :span="18">
              <a-input v-model:value="searchTerm" placeholder="搜索或过滤标签" allow-clear />
            </a-col>
            <a-col :span="6">
              <a-button @click="showCreateTagModal" style="width: 100%;">新增标签</a-button>
            </a-col>
          </a-row>

          <div v-if="tagsLoading" style="text-align: center; padding: 20px;">
            <a-spin />
            <p>加载标签中...</p>
          </div>
          <div v-else-if="filteredTagOptions.length === 0 && searchTerm">
            <a-empty description="没有找到匹配的标签" />
          </div>
          <div v-else-if="filteredTagOptions.length === 0 && !searchTerm">
            <a-empty description="暂无标签，请新增" />
          </div>
          <!-- 修复点：移除 a-form-item-rest -->
          <a-checkbox-group v-model:value="formState.tagIds" style="width: 100%;">
            <a-row :gutter="[8, 8]">
              <a-col v-for="tag in filteredTagOptions" :key="tag.value" :span="3">
                <a-checkbox :value="tag.value" class="tag-checkbox">
                  {{ tag.label }}
                </a-checkbox>
              </a-col>
            </a-row>
          </a-checkbox-group>
        </a-space>
      </a-form-item>

      <a-form-item :wrapper-col="{ offset: 4, span: 20 }">
        <a-button type="primary" html-type="submit" :loading="loading">
          {{ articleId ? '保存修改' : '发布' }}
        </a-button>
        <a-button style="margin-left: 10px;" @click="goBack">
          取消
        </a-button>
      </a-form-item>
    </a-form>

    <a-modal
      v-model:open="isCreateTagModalVisible"
      title="新增标签"
      @ok="handleCreateTagOk"
      @cancel="handleCreateTagCancel"
      :confirm-loading="createTagLoading"
    >
      <a-form-item label="标签名称">
        <a-input v-model:value="newTagName" placeholder="请输入新标签名称" />
      </a-form-item>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { createArticle, getAllTags, createTag, searchTags, getArticleDetail, updateArticle } from '@/api/article';
import { useAuthStore } from '@/store/auth';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import Editor from '@tinymce/tinymce-vue';

interface Tag {
  tagId: number;
  tagName: string;
}

interface ArticleFormState {
  title: string;
  editorType: 'markdown' | 'rich_text';
  content: string;
  tagIds: number[];
}

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const authStore = useAuthStore();

const articleId = computed(() => {
  const id = route.params.id;
  return typeof id === 'string' && !isNaN(parseInt(id)) ? parseInt(id) : undefined;
});

const allTags = ref<Tag[]>([]);
const tagsLoading = ref(false);
const searchTerm = ref('');

const isCreateTagModalVisible = ref(false);
const newTagName = ref('');
const createTagLoading = ref(false);

const filteredTagOptions = computed(() => {
  const options = allTags.value.map(tag => ({
    label: tag.tagName,
    value: tag.tagId
  }));
  const selectedOptions = options.filter(option => formState.tagIds.includes(option.value));
  const unselectedOptions = options.filter(option => !formState.tagIds.includes(option.value));
  selectedOptions.sort((a, b) => a.label.localeCompare(b.label));
  unselectedOptions.sort((a, b) => a.label.localeCompare(b.label));
  let combinedOptions = [...selectedOptions, ...unselectedOptions];
  if (searchTerm.value) {
    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
    combinedOptions = combinedOptions.filter(option =>
      option.label.toLowerCase().includes(lowerCaseSearchTerm)
    );
    return combinedOptions;
  } else {
    return combinedOptions.slice(0, 24);
  }
});

const formState = reactive<ArticleFormState>({
  title: '',
  editorType: 'markdown',
  content: '',
  tagIds: []
});

const contentPlaceholder = computed(() => {
  if (formState.editorType === 'markdown') {
    return '请输入 Markdown 格式的文章内容... 支持 Markdown 语法。';
  } else {
    return '请输入富文本格式的文章内容... 您可以使用HTML标签或将由富文本编辑器生成的内容粘贴到此处。';
  }
});

const handleEditorTypeChange = () => {
  formState.content = '';
};

const tinymceInit = {
  height: 500,
  menubar: false,
  plugins: [
    'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview', 'anchor',
    'searchreplace', 'visualblocks', 'code', 'fullscreen',
    'insertdatetime', 'media', 'table', 'help', 'wordcount'
  ],
  toolbar:
    'undo redo | formatselect | bold italic backcolor | \
    alignleft aligncenter alignright alignjustify | \
    bullist numlist outdent indent | removeformat | help | link image media | \
    insertdatetime | table | preview | fullscreen | code | wordcount |',
  tinymceScriptSrc: '/tinymce/tinymce.min.js'
};

const fetchAllTags = async () => {
  tagsLoading.value = true;
  try {
    const res = await getAllTags();
    if (res.data.code === 200 && res.data.data) {
      allTags.value = res.data.data;
    } else {
      message.error(res.data.message || '获取标签失败！');
    }
  } catch (error) {
    console.error('获取标签接口调用失败:', error);
    message.error('网络错误，无法获取标签！');
  } finally {
    tagsLoading.value = false;
  }
};

const fetchArticleDetail = async (id: number) => {
  loading.value = true;
  try {
    const res = await getArticleDetail(id);
    if (res.data.code === 200 && res.data.data) {
      const article = res.data.data.articleInfo;
      const content = res.data.data.content;
      const tags = res.data.data.tags;
      formState.title = article.title;
      formState.editorType = article.editorType as 'markdown' | 'rich_text';
      formState.content = content;
      formState.tagIds = tags ? tags.map(tag => tag.tagId) : [];
    } else {
      message.error(res.data.message || '获取文章详情失败！');
      router.replace('/articles');
    }
  } catch (error) {
    console.error('获取文章详情失败:', error);
    message.error('网络错误或服务器异常，获取文章详情失败！');
    router.replace('/articles');
  } finally {
    loading.value = false;
  }
};

watch(articleId, (newId) => {
  if (newId) {
    fetchArticleDetail(newId);
  } else {
    formState.title = '';
    formState.editorType = 'markdown';
    formState.content = '';
    formState.tagIds = [];
  }
}, { immediate: true });

onMounted(() => {
  fetchAllTags();
});

const showCreateTagModal = () => {
  isCreateTagModalVisible.value = true;
  newTagName.value = '';
};

const handleCreateTagCancel = () => {
  isCreateTagModalVisible.value = false;
  newTagName.value = '';
};

const handleCreateTagOk = async () => {
  if (!newTagName.value.trim()) {
    message.warn('标签名称不能为空！');
    return;
  }
  createTagLoading.value = true;
  try {
    const searchRes = await searchTags(newTagName.value.trim());
    if (searchRes.data.code === 200 && searchRes.data.data && searchRes.data.data.length > 0) {
      message.warn(`标签 "${newTagName.value.trim()}" 已存在！`);
      return;
    }
    const createRes = await createTag(newTagName.value.trim());
    if (createRes.data.code === 200 && createRes.data.data) {
      message.success(`标签 "${newTagName.value.trim()}" 创建成功！`);
      isCreateTagModalVisible.value = false;
      newTagName.value = '';
      await fetchAllTags();
    } else {
      message.error(createRes.data.message || '创建标签失败！');
    }
  } catch (error) {
    console.error('新增标签失败:', error);
    message.error('网络错误或服务器异常，新增标签失败！');
  } finally {
    createTagLoading.value = false;
  }
};

const onFinish = async (values: ArticleFormState) => {
  loading.value = true;
  const userId = authStore.user?.userId;
  if (userId === undefined || userId === null) {
    message.error('用户未登录，无法提交文章。');
    loading.value = false;
    return;
  }
  // 直接使用 values.tagIds，因为现在 a-form 会正确收集它
  const selectedTagIds = values.tagIds;
  console.log('提交文章时，选中的标签ID:', selectedTagIds); // Added log for debugging
  try {
    let res;
    if (articleId.value) {
      res = await updateArticle(userId, {
        articleId: articleId.value,
        title: values.title,
        editorType: values.editorType,
        content: values.content,
        tags: selectedTagIds
      });
    } else {
      res = await createArticle(userId, {
        title: values.title,
        editorType: values.editorType,
        content: values.content,
        tags: selectedTagIds
      });
    }
    if (res.data.code === 200) {
      message.success(articleId.value ? '文章修改成功！' : '文章发布成功！');
      router.push('/articles');
    } else {
      message.error(res.data.message || (articleId.value ? '文章修改失败！' : '文章发布失败！'));
    }
  } catch (error) {
    console.error('文章提交失败:', error);
    message.error('网络错误或服务器异常，提交失败！');
  } finally {
    loading.value = false;
  }
};

const onFinishFailed = (errorInfo: any) => {
  message.error('请检查表单填写，有必填项未填写或格式不正确。');
};

const goBack = () => {
  router.back();
};
</script>

<style scoped>
.article-publish-container {
  max-width: 1000px;
  margin: 50px auto;
  padding: 24px;
  background: #fafafa;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 24px;
  color: #222;
  text-align: center;
  letter-spacing: 1px;
}

.publish-form {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
}

.ant-form-item {
  margin-bottom: 20px;
}

.ant-form-item-label > label {
  font-weight: bold;
}

.editor-note {
  font-size: 12px;
  color: #888;
  margin-top: 5px;
}

.md-editor-v3,
.rich-text-editor {
  min-height: 400px;
}

:deep(.md-editor-v3-container) {
  border: 1px solid #d9d9d9;
  border-radius: 6px;
}

.tag-checkbox {
  display: block;
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background-color: #f0f2f5;
  transition: all 0.3s;
  text-align: center;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tag-checkbox:hover {
  border-color: #4096ff;
  box-shadow: 0 0 0 2px rgba(5, 145, 255, 0.1);
}

.tag-checkbox.ant-checkbox-wrapper-checked {
  background-color: #e6f4ff;
  border-color: #1677ff;
}

.tag-checkbox :deep(.ant-checkbox) {
  display: none;
}
</style>
