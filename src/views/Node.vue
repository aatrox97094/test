<template>
  <a-layout style="min-height: 100vh;">
    <a-layout-sider width="350" style="background: #fff; padding: 20px; border-right: 1px solid #f0f0f0;">
      <a-card title="节点信息" :bordered="false" class="sidebar-card">
        <a-descriptions :column="1" bordered size="small">
          <a-descriptions-item label="名称">
            <template v-if="!isEditingNodeName && canEdit">
              {{ nodeData?.name || '加载中...' }}
              <a-button type="link" size="small" @click="startEditNodeName">
                <template #icon><EditOutlined /></template>
              </a-button>
            </template>
            <template v-else-if="!isEditingNodeName && !canEdit">
              {{ nodeData?.name || '加载中...' }}
            </template>
            <template v-else>
              <a-input v-model:value="editableNodeName" @pressEnter="saveNodeName" style="width: calc(100% - 40px);" />
              <a-button type="link" size="small" @click="saveNodeName">
                <template #icon><CheckOutlined /></template>
              </a-button>
              <a-button type="link" size="small" @click="cancelEditNodeName">
                <template #icon><CloseOutlined /></template>
              </a-button>
            </template>
          </a-descriptions-item>
          <a-descriptions-item label="节点ID">
            {{ nodeData?.node_id || '加载中...' }}
          </a-descriptions-item>
          <a-descriptions-item label="所属图谱">
            {{ graphInfo?.name || '加载中...' }}
          </a-descriptions-item>
          <a-descriptions-item label="掌握度">
            <a-tag :color="getMasteryColor(masteryLevel)" :loading="masteryLoading">
              {{ masteryLevel }}
            </a-tag>
          </a-descriptions-item>
        </a-descriptions>

        <a-divider />

        <div class="tags-section">
          <h3><TagOutlined /> 标签</h3>
          <a-space wrap>
            <a-tag v-for="tag in nodeData?.tags" :key="tag.tag_id" :closable="canEdit" @close="confirmRemoveTag(tag.tag_id)">
              {{ tag.name }}
            </a-tag>
            <a-tooltip v-if="canEdit" title="添加标签">
              <a-button size="small" @click="showAddTagModal">
                <template #icon><PlusOutlined /></template>
                添加
              </a-button>
            </a-tooltip>
          </a-space>
        </div>

        <a-divider v-if="canEdit" />

        <a-button v-if="canEdit" type="primary" block @click="showEditNodeModal" style="margin-bottom: 10px;">
          <template #icon><EditOutlined /></template>
          编辑节点信息
        </a-button>

        <a-button v-if="canEdit" type="danger" block @click="confirmDeleteNode">
          <template #icon><DeleteOutlined /></template>
          删除节点
        </a-button>
      </a-card>
    </a-layout-sider>

    <a-layout-content style="padding: 20px;">
      <a-card :bordered="false" class="main-content-card">
        <a-tabs v-model:activeKey="activeTabKey" @change="onTabChange">
          <a-tab-pane key="description" tab="详细描述">
            <div class="markdown-content">
              <div v-if="nodeData?.description" v-html="renderedDescription"></div>
              <a-empty v-else description="暂无详细描述" />
            </div>
          </a-tab-pane>
          <a-tab-pane key="smartAdvice" tab="智能建议">
            <div class="smart-advice-container">
              <div class="smart-advice-header">
                <h3><BulbOutlined /> 智能学习建议</h3>
                <a-button 
                  type="primary" 
                  :loading="smartAdviceLoading"
                  @click="generateSmartAdvice"
                  :disabled="!nodeData || !allGraphNodes.length"
                >
                  <template #icon><BulbOutlined /></template>
                  {{ smartAdvice ? '重新生成' : '生成建议' }}
                </a-button>
              </div>
              
              <a-skeleton :loading="smartAdviceLoading" active>
                <div v-if="smartAdvice" class="smart-advice-content">
                  <div class="advice-section">
                    <h4><BulbOutlined /> 学习建议</h4>
                    <div class="markdown-content">
                      <div v-html="renderedSmartAdvice"></div>
                    </div>
                  </div>
                  <a-divider />
                  <div class="neighbors-section">
                    <h4><NodeIndexOutlined /> 相关节点</h4>
                    <div v-if="neighborNodes.length > 0" class="neighbor-nodes">
                      <a-button 
                        v-for="neighbor in neighborNodes" 
                        :key="neighbor.node_id"
                        type="default" 
                        @click="goToNode(neighbor.node_id)"
                        class="neighbor-node-btn"
                      >
                        {{ neighbor.name }}
                      </a-button>
                    </div>
                    <a-empty v-else description="暂无相关节点" />
                  </div>
                </div>
                <div v-else-if="!smartAdviceLoading" class="empty-advice">
                  <a-empty description="点击上方按钮生成智能学习建议">
                    <template #image>
                      <BulbOutlined style="font-size: 48px; color: #d9d9d9;" />
                    </template>
                  </a-empty>
                </div>
              </a-skeleton>
            </div>
          </a-tab-pane>
          <a-tab-pane key="relatedContent" tab="相关内容">
            <a-skeleton :loading="articlesLoading || problemsLoading" active>
              <template v-if="activeTabKey === 'relatedContent'">
                <h3><BulbOutlined /> 相关题目</h3>
                <a-list
                  item-layout="horizontal"
                  :data-source="relatedProblems"
                  :loading="problemsLoading"
                  class="content-list"
                >
                  <template #renderItem="{ item }">
                    <a-list-item>
                      <a-list-item-meta>
                        <template #title>
                          <a @click="goToProblemDetail(item.id)">{{ item.title }}</a>
                          <a-tag 
                            :color="getProblemStatusColor(problemStatusMap.get(item.id) || '未尝试')" 
                            style="margin-left: 8px;"
                          >
                            {{ problemStatusMap.get(item.id) || '未尝试' }}
                          </a-tag>
                        </template>
                        <template #description>
                          难度: {{ item.difficulty }} | 标签: <a-tag v-for="tag in item.tags" :key="tag.tagId">{{ tag.tagName }}</a-tag>
                        </template>
                      </a-list-item-meta>
                    </a-list-item>
                  </template>
                  <template #empty>
                    <a-empty description="暂无相关题目" v-if="!problemsLoading" />
                  </template>
                </a-list>
                <a-pagination
                  v-if="problemsPagination.total > problemsPagination.pageSize"
                  v-model:current="problemsPagination.current"
                  :page-size="problemsPagination.pageSize"
                  :total="problemsPagination.total"
                  show-less-items
                  @change="handleProblemPageChange"
                  style="text-align: right; margin-top: 15px;"
                />

                <a-divider />

                <h3><BookOutlined /> 相关文章</h3>
                <a-list
                  item-layout="horizontal"
                  :data-source="relatedArticles"
                  :loading="articlesLoading"
                  class="content-list"
                >
                  <template #renderItem="{ item }">
                    <a-list-item>
                      <a-list-item-meta>
                        <template #title>
                          <a @click="goToArticleDetail(item.articleId)">{{ item.title }}</a>
                        </template>
                        <template #description>
                          作者: {{ item.author?.userName || '未知' }} | 浏览量: {{ item.viewCount }}
                        </template>
                      </a-list-item-meta>
                    </a-list-item>
                  </template>
                  <template #empty>
                    <a-empty description="暂无相关文章" v-if="!articlesLoading" />
                  </template>
                </a-list>
                <a-pagination
                  v-if="articlesPagination.total > articlesPagination.pageSize"
                  v-model:current="articlesPagination.current"
                  :page-size="articlesPagination.pageSize"
                  :total="articlesPagination.total"
                  show-less-items
                  @change="handleArticlePageChange"
                  style="text-align: right; margin-top: 15px;"
                />
              </template>
            </a-skeleton>
          </a-tab-pane>
        </a-tabs>
      </a-card>
    </a-layout-content>

    <a-modal
      v-model:open="isAddTagModalVisible"
      title="添加标签"
      @ok="handleAddTagOk"
      @cancel="handleAddTagCancel"
    >
      <a-space direction="vertical" style="width: 100%;">
        <p>选择现有标签:</p>
        <a-select
          v-model:value="selectedTagsToAdd"
          mode="multiple"
          style="width: 100%"
          placeholder="请选择标签"
          :options="availableTags.map(tag => ({ value: tag.tagId, label: tag.tagName }))"
        />
        <a-divider>或</a-divider>
        <p>创建新标签:</p>
        <a-input v-model:value="newTagName" placeholder="输入新标签名" />
      </a-space>
    </a-modal>

    <a-modal
      v-model:open="isEditNodeModalVisible"
      title="编辑节点信息"
      @ok="handleEditNodeOk"
      @cancel="handleEditNodeCancel"
      :confirmLoading="editNodeLoading"
    >
      <a-form layout="vertical">
        <a-form-item label="节点名称" required>
          <a-input 
            v-model:value="editNodeForm.name" 
            placeholder="请输入节点名称"
            :maxlength="100"
            show-count
          />
        </a-form-item>
        <a-form-item label="节点描述">
          <a-textarea 
            v-model:value="editNodeForm.description" 
            placeholder="请输入节点描述"
            :rows="6"
            :maxlength="1000"
            show-count
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router'; // <-- 修复点：移除 =>
import { message, Modal } from 'ant-design-vue';
import {
  TagOutlined,
  PlusOutlined,
  BulbOutlined,
  BookOutlined,
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  FileTextOutlined,
  NodeIndexOutlined,
} from '@ant-design/icons-vue';
import { marked } from 'marked';
import type { Tokens } from 'marked';
import hljs from 'highlight.js';
import { useAuthStore } from '@/store/auth';

// 导入 API 函数
import { getNodeById, updateNode, deleteNode, addTagToNode, removeTagFromNode, getGraphDetails } from '@/api/graph';
import { searchArticlesByTagId, getAllTags, createTag } from '@/api/article';
import { getProblemsByTag, getSubmissionsByUserIdAndProblemId } from '@/api/problems';

// 接口定义
interface NodeData {
  node_id: number;
  graph_id: number; // 从 getNodeById 接口获取
  name: string;
  description?: string | null;
  tags?: { tag_id: number; name: string }[];
  creator_id?: number; // 创建者ID
  creator_name?: string; // 创建者名称
}

interface Tag {
  tagId: number;
  tagName: string;
}

interface ArticleData {
  articleId: number;
  title: string;
  author: { userName: string };
  viewCount: number;
}

interface ProblemData {
  id: number;
  title: string;
  difficulty: string;
  tags: { tagId: number; tagName: string }[];
}

interface GraphInfo {
  graph_id: number;
  name: string;
  description: string;
  user_id: number;
}

// 掌握度类型
type MasteryLevel = '已掌握' | '学习中' | '待学习';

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

// 定义接收的 props
interface NodeProps {
  node_id: string; // 路由参数会作为字符串 prop 传递
}
const props = defineProps<NodeProps>();

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// 从 props 中获取 nodeId
const nodeId = computed(() => Number(props.node_id));

// 节点信息
const nodeData = ref<NodeData | null>(null);

// 图谱信息
const graphInfo = ref<GraphInfo | null>(null);

// 掌握度相关
const masteryLevel = ref<MasteryLevel>('待学习');
const masteryLoading = ref(false);

// 题目状态映射
const problemStatusMap = ref<Map<number, ProblemStatus>>(new Map());

// 智能建议相关
const smartAdvice = ref<string>('');
const smartAdviceLoading = ref(false);
const neighborNodes = ref<{ node_id: number; name: string; description: string }[]>([]);
const allGraphNodes = ref<{ node_id: number; name: string; description: string }[]>([]);
const allGraphRelationships = ref<{ rel_id: number; parent_id: number; child_id: number }[]>([]);

// 权限控制 - 只允许图谱创建者编辑节点
const canEdit = computed(() => {
  if (!nodeData.value || !authStore.user || !graphInfo.value) {
    console.log('canEdit: 必要数据缺失', { 
      hasNodeData: !!nodeData.value, 
      hasUser: !!authStore.user,
      hasGraphInfo: !!graphInfo.value
    });
    return false;
  }
  
  const isGraphOwner = graphInfo.value.user_id === authStore.user.userId;
  console.log('canEdit: 图谱权限检查', {
    graph_user_id: graphInfo.value.user_id,
    current_user_id: authStore.user.userId,
    isGraphOwner
  });
  
  return isGraphOwner;
});

// 自定义marked渲染器
const customRenderer = new marked.Renderer();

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

// 配置标题渲染
customRenderer.heading = (token: Tokens.Heading): string => {
  const { text, depth } = token;
  const id = text.toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, '-');
  return `<h${depth} id="${id}" class="markdown-h${depth}">${text}</h${depth}>`;
};

// Markdown渲染
const renderedDescription = computed(() => {
  if (!nodeData.value?.description) return '';
  try {
    return marked(nodeData.value.description, {
      renderer: customRenderer,
      gfm: true,
      breaks: true
    });
  } catch (error) {
    console.error('Markdown渲染错误:', error);
    return nodeData.value.description;
  }
});

// 智能建议Markdown渲染
const renderedSmartAdvice = computed(() => {
  if (!smartAdvice.value) return '';
  try {
    return marked(smartAdvice.value, {
      renderer: customRenderer,
      gfm: true,
      breaks: true
    });
  } catch (error) {
    console.error('智能建议Markdown渲染错误:', error);
    return smartAdvice.value;
  }
});

// 节点名称编辑状态
const isEditingNodeName = ref(false);
const editableNodeName = ref('');

// 节点描述编辑状态
const isEditingNodeDescription = ref(false);
const editableNodeDescription = ref('');

// 标签管理
const isAddTagModalVisible = ref(false);
const newTagName = ref('');
const availableTags = ref<Tag[]>([]);
const selectedTagsToAdd = ref<number[]>([]);

// 编辑节点信息
const isEditNodeModalVisible = ref(false);
const editNodeLoading = ref(false);
const editNodeForm = ref({
  name: '',
  description: ''
});

// 右侧面板内容
const activeTabKey = ref('description');
const relatedArticles = ref<ArticleData[]>([]);
const relatedProblems = ref<ProblemData[]>([]);

// 加载状态
const articlesLoading = ref(false);
const problemsLoading = ref(false);

// 分页状态
const articlesPagination = ref({ current: 1, pageSize: 5, total: 0 });
const problemsPagination = ref({ current: 1, pageSize: 5, total: 0 });

// --- 数据获取函数 ---

// 获取当前节点的邻居节点
const getNeighborNodes = (currentNodeId: number) => {
  if (!allGraphNodes.value.length || !allGraphRelationships.value.length) {
    return [];
  }
  
  const neighborIds = new Set<number>();
  
  // 查找所有与当前节点相关的关系
  allGraphRelationships.value.forEach(rel => {
    if (rel.parent_id === currentNodeId) {
      neighborIds.add(rel.child_id);
    }
    if (rel.child_id === currentNodeId) {
      neighborIds.add(rel.parent_id);
    }
  });
  
  // 根据ID获取邻居节点信息
  const neighbors = allGraphNodes.value.filter(node => neighborIds.has(node.node_id));
  
  console.log('getNeighborNodes: 当前节点', currentNodeId, '的邻居节点:', neighbors);
  return neighbors;
};

// 生成智能学习建议（流式输出）
const generateSmartAdvice = async () => {
  if (!nodeData.value || !allGraphNodes.value.length) {
    console.log('generateSmartAdvice: 节点数据或图谱数据不完整');
    return;
  }
  
  smartAdviceLoading.value = true;
  smartAdvice.value = ''; // 清空之前的内容
  
  try {
    // 获取邻居节点
    neighborNodes.value = getNeighborNodes(nodeData.value.node_id);
    
    // 构建提示词
    const nodeName = nodeData.value.name;
    const nodeDescription = nodeData.value.description ? nodeData.value.description.substring(0, 300) : '暂无描述';
    const neighborNames = neighborNodes.value.map(n => n.name).join('、');
    
    const prompt = `请为Python编程学习节点"${nodeName}"生成详细的学习建议。

节点描述：${nodeDescription}

相关节点：${neighborNames}

请生成200-300字的详细学习建议，包括以下内容：

## 学习路径规划
- 建议的学习顺序和步骤
- 每个阶段的学习重点
- 预计学习时间安排

## 核心知识点
- 必须掌握的核心概念
- 容易混淆的概念辨析
- 重要语法规则和最佳实践

## 学习难点与解决方案
- 常见的学习难点分析
- 针对性的解决策略
- 避免常见错误的方法

## 实践项目建议
- 适合的练习项目推荐
- 从简单到复杂的项目进阶
- 项目中的关键技能点

## 关联学习建议
- 与其他相关节点的学习顺序
- 前置知识要求
- 后续学习方向

## 学习资源推荐
- 推荐的学习材料
- 在线练习平台
- 社区和论坛资源

请用中文回答，语言要详细且实用，适合不同水平的学习者参考。`;

    console.log('generateSmartAdvice: 开始调用DeepSeek API生成学习建议（流式输出）');
    console.log('请求参数:', {
      model: 'deepseek-chat',
      stream: true,
      max_tokens: 2000
    });
    
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的Python编程学习导师，擅长为学习者提供个性化的学习建议和指导。使用md格式输出文本'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: true  // 启用流式输出
      })
    });
    
    console.log('API响应状态:', response.status);
    console.log('API响应头:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法获取响应流');
    }
    
    console.log('开始处理流式响应...');
    const decoder = new TextDecoder();
    let fullContent = '';
    let buffer = '';
    let chunkCount = 0;
    
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          console.log('流式读取完成');
          break;
        }
        
        chunkCount++;
        console.log(`处理第 ${chunkCount} 个数据块，大小: ${value.length} bytes`);
        
        // 解码新数据并添加到缓冲区
        const decoded = decoder.decode(value, { stream: true });
        buffer += decoded;
        console.log('解码后的数据片段:', decoded.substring(0, 100) + '...');
        
        // 处理缓冲区中的完整行
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // 保留最后一个不完整的行
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            console.log('处理数据行:', data.substring(0, 50) + '...');
            
            if (data === '[DONE]') {
              console.log('generateSmartAdvice: 流式输出完成');
              break;
            }
            
            if (data) {
              try {
                const parsed = JSON.parse(data);
                if (parsed.choices && parsed.choices[0] && parsed.choices[0].delta && parsed.choices[0].delta.content) {
                  const content = parsed.choices[0].delta.content;
                  fullContent += content;
                  smartAdvice.value = fullContent; // 实时更新显示内容
                  console.log('流式输出片段:', content);
                } else {
                  console.log('解析的数据没有内容:', parsed);
                }
              } catch (e) {
                console.log('解析JSON失败:', data, e);
              }
            }
          }
        }
      }
      
      // 处理剩余的缓冲区内容
      if (buffer.trim()) {
        console.log('处理剩余缓冲区:', buffer);
      }
      
      console.log(`流式处理完成，总块数: ${chunkCount}, 总字符数: ${fullContent.length}`);
      
    } finally {
      reader.releaseLock();
    }
    
    console.log('generateSmartAdvice: 学习建议生成成功');
    
  } catch (error) {
    console.error('generateSmartAdvice: 生成学习建议失败:', error);
    smartAdvice.value = '抱歉，暂时无法生成学习建议，请稍后再试。';
  } finally {
    smartAdviceLoading.value = false;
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

// 计算掌握度
const calculateMasteryLevel = (problemStatuses: ProblemStatus[]): MasteryLevel => {
  if (problemStatuses.length === 0) {
    return '待学习';
  }
  
  const passedCount = problemStatuses.filter(status => status === '已通过').length;
  const totalCount = problemStatuses.length;
  
  // 如果只有一个题目，通过就算掌握
  if (totalCount === 1) {
    return passedCount >= 1 ? '已掌握' : '待学习';
  }
  
  // 如果有多个题目，至少通过两个才算掌握
  if (totalCount > 1) {
    if (passedCount >= 2) {
      return '已掌握';
    } else if (passedCount >= 1) {
      return '学习中';
    } else {
      return '待学习';
    }
  }
  
  return '待学习';
};

// 获取所有相关题目的状态
const fetchAllProblemStatuses = async () => {
  if (!relatedProblems.value || relatedProblems.value.length === 0) {
    console.log('fetchAllProblemStatuses: 无相关题目');
    masteryLevel.value = '待学习';
    return;
  }
  
  masteryLoading.value = true;
  console.log('fetchAllProblemStatuses: 开始获取所有题目的提交状态');
  
  try {
    const statusPromises = relatedProblems.value.map(async (problem) => {
      const submissions = await fetchProblemSubmissions(problem.id);
      const status = getProblemStatus(submissions);
      problemStatusMap.value.set(problem.id, status);
      console.log(`题目 ${problem.id} (${problem.title}) 状态: ${status}`);
      return status;
    });
    
    const allStatuses = await Promise.all(statusPromises);
    masteryLevel.value = calculateMasteryLevel(allStatuses);
    
    console.log('fetchAllProblemStatuses: 所有题目状态获取完成:', {
      problemStatuses: allStatuses,
      masteryLevel: masteryLevel.value
    });
  } catch (error) {
    console.error('fetchAllProblemStatuses: 获取题目状态异常:', error);
    masteryLevel.value = '待学习';
  } finally {
    masteryLoading.value = false;
  }
};

// 获取掌握度对应的颜色
const getMasteryColor = (level: MasteryLevel): string => {
  switch (level) {
    case '已掌握':
      return 'green';
    case '学习中':
      return 'orange';
    case '待学习':
      return 'default';
    default:
      return 'default';
  }
};

// 获取题目状态对应的颜色
const getProblemStatusColor = (status: ProblemStatus): string => {
  switch (status) {
    case '已通过':
      return 'green';
    case '尝试中':
      return 'orange';
    case '未尝试':
      return 'default';
    default:
      return 'default';
  }
};

const fetchGraphInfo = async (graphId: number) => {
  console.log('fetchGraphInfo: 开始获取图谱信息，graphId:', graphId);
  try {
    const response = await getGraphDetails(graphId);
    console.log('fetchGraphInfo: API响应:', response);
    if (response.data.code === 200 && response.data.data) {
      graphInfo.value = {
        graph_id: response.data.data.graph_id,
        name: response.data.data.name,
        description: response.data.data.description,
        user_id: response.data.data.user_id,
      };
      
      // 保存所有节点和关系数据
      allGraphNodes.value = response.data.data.nodes || [];
      allGraphRelationships.value = response.data.data.relationships || [];
      
      console.log('fetchGraphInfo: 图谱信息获取成功:', graphInfo.value);
      console.log('fetchGraphInfo: 节点数量:', allGraphNodes.value.length);
      console.log('fetchGraphInfo: 关系数量:', allGraphRelationships.value.length);
    } else {
      console.error('fetchGraphInfo: 获取图谱信息失败，API返回:', response.data.code, response.data.message);
    }
  } catch (error) {
    console.error('fetchGraphInfo: 获取图谱信息异常:', error);
  }
};

const fetchNodeDetails = async (id: number) => {
  console.log('fetchNodeDetails: 开始获取节点详情，nodeId:', id);
  if (isNaN(id)) {
    message.error('URL中缺少有效的节点ID，无法加载节点详情。');
    router.push('/graph');
    console.log('fetchNodeDetails: 无效的节点ID，已重定向到 /graph。');
    return;
  }
  
  try {
    const response = await getNodeById(id);
    console.log('fetchNodeDetails: API响应:', response);
    // 检查 code 是否为 200 (后端成功码)，且 data 存在
    if (response.data.code === 200 && response.data.data) {
      nodeData.value = {
        node_id: response.data.data.node_id,
        graph_id: response.data.data.graph_id,
        name: response.data.data.name,
        description: response.data.data.description,
        tags: response.data.data.tags?.map(t => ({ tag_id: t.tag_id, name: t.name })) || [],
        creator_id: response.data.data.creator_id,
        creator_name: response.data.data.creator_name,
      };
      // 初始化可编辑字段
      editableNodeName.value = nodeData.value.name;
      editableNodeDescription.value = nodeData.value.description || '';
      console.log('fetchNodeDetails: 节点详情获取成功:', nodeData.value);
      
      // 获取图谱信息
      await fetchGraphInfo(nodeData.value.graph_id);

    } else {
      // 如果 code 不为 200，则视为错误
      const errorMessage = response.data.message && response.data.message !== '操作成功'
                           ? response.data.message
                           : '获取节点详情失败，请检查节点ID或网络。';
      message.error(errorMessage);
      router.push('/graph');
      console.error('fetchNodeDetails: 获取节点详情失败，API返回:', response.data.code, response.data.message);
    }
  } catch (error) {
    console.error('fetchNodeDetails: 获取节点详情异常:', error);
    message.error('获取节点详情异常，请稍后再试。');
    router.push('/graph');
  }
};

const fetchRelatedContent = async () => {
  console.log('fetchRelatedContent: 开始获取相关内容。');
  if (!nodeData.value || !nodeData.value.tags || nodeData.value.tags.length === 0) {
    relatedArticles.value = [];
    relatedProblems.value = [];
    articlesPagination.value.total = 0;
    problemsPagination.value.total = 0;
    console.log('fetchRelatedContent: 节点数据或标签为空，不获取相关内容。');
    return;
  }

  const tagIds = nodeData.value.tags.map(tag => tag.tag_id);

  // 获取相关题目
  problemsLoading.value = true;
  console.log('fetchRelatedContent: 开始获取相关题目，标签ID:', tagIds);
  try {
    let allProblemsForTags: ProblemData[] = [];
    for (const tagId of tagIds) {
      const res = await getProblemsByTag(tagId);
      if (res.data.code === 200 && res.data.data) {
        allProblemsForTags = allProblemsForTags.concat(res.data.data.map((problem: any) => ({
          id: problem.id,
          title: problem.title,
          difficulty: problem.difficulty,
          tags: problem.tags?.map((t: any) => ({ tagId: t.tagId, tagName: t.tagName })) || [],
        })));
        console.log(`fetchRelatedContent: 标签ID ${tagId} 的题目获取成功。`);
      } else {
        const errorMessage = res.data.message && res.data.message !== '操作成功'
                             ? res.data.message
                             : `获取标签ID ${tagId} 的相关题目失败。`;
        console.error(`fetchRelatedContent: 获取相关题目失败 (Tag ID: ${tagId}):`, errorMessage);
      }
    }
    const uniqueProblems = Array.from(new Map(allProblemsForTags.map(item => [item['id'], item])).values());
    problemsPagination.value.total = uniqueProblems.length;
    relatedProblems.value = uniqueProblems.slice(
      (problemsPagination.value.current - 1) * problemsPagination.value.pageSize,
      problemsPagination.value.current * problemsPagination.value.pageSize
    );
    console.log('fetchRelatedContent: 相关题目处理完成，总数:', uniqueProblems.length);
    
    // 获取所有题目的提交状态
    await fetchAllProblemStatuses();
  } catch (error) {
    console.error('fetchRelatedContent: 获取相关题目异常:', error);
    message.error('获取相关题目异常。');
  } finally {
    problemsLoading.value = false;
  }

  // 获取相关文章
  articlesLoading.value = true;
  console.log('fetchRelatedContent: 开始获取相关文章，标签ID:', tagIds);
  try {
    let allArticlesForTags: ArticleData[] = [];
    for (const tagId of tagIds) {
      const res = await searchArticlesByTagId(tagId);
      if (res.data.code === 200 && res.data.data) {
        allArticlesForTags = allArticlesForTags.concat(res.data.data.map((article: any) => ({
          articleId: article.articleInfo.articleId,
          title: article.articleInfo.title,
          author: { userName: article.articleInfo.author?.userName || '未知' },
          viewCount: article.viewCount,
        })));
        console.log(`fetchRelatedContent: 标签ID ${tagId} 的文章获取成功。`);
      } else {
        const errorMessage = res.data.message && res.data.message !== '操作成功'
                             ? res.data.message
                             : `获取标签ID ${tagId} 的相关文章失败。`;
        console.error(`fetchRelatedContent: 获取相关文章失败 (Tag ID: ${tagId}):`, errorMessage);
      }
    }
    const uniqueArticles = Array.from(new Map(allArticlesForTags.map(item => [item['articleId'], item])).values());
    articlesPagination.value.total = uniqueArticles.length;
    relatedArticles.value = uniqueArticles.slice(
      (articlesPagination.value.current - 1) * articlesPagination.value.pageSize,
      articlesPagination.value.current * articlesPagination.value.pageSize
    );
    console.log('fetchRelatedContent: 相关文章处理完成，总数:', uniqueArticles.length);
  } catch (error) {
    console.error('fetchRelatedContent: 获取相关文章异常:', error);
    message.error('获取相关文章异常。');
  } finally {
    articlesLoading.value = false;
  }
};


const fetchAllAvailableTags = async () => {
  console.log('fetchAllAvailableTags: 开始获取所有可用标签。');
  try {
    const response = await getAllTags();
    console.log('fetchAllAvailableTags: API响应:', response);
    if (response.data.code === 200 && response.data.data) {
      availableTags.value = response.data.data.map(tag => ({ tagId: tag.tagId, tagName: tag.tagName }));
      console.log('fetchAllAvailableTags: 所有可用标签获取成功。');
    } else {
      const errorMessage = response.data.message && response.data.message !== '操作成功'
                           ? response.data.message
                           : '获取所有标签失败。';
      message.error(errorMessage);
      console.error('fetchAllAvailableTags: 获取所有标签失败，API返回:', response.data.code, response.data.message);
    }
  } catch (error) {
    console.error('fetchAllAvailableTags: 获取所有标签异常:', error);
    message.error('获取所有标签异常。');
  }
};

// --- 节点信息编辑操作 ---
const startEditNodeName = () => {
  editableNodeName.value = nodeData.value?.name || '';
  isEditingNodeName.value = true;
  console.log('startEditNodeName: 开始编辑节点名称。');
};

const saveNodeName = async () => {
  console.log('saveNodeName: 尝试保存节点名称。');
  if (!nodeData.value) {
    console.warn('saveNodeName: 节点数据未加载。');
    return;
  }
  if (editableNodeName.value.trim() === nodeData.value.name.trim()) {
    isEditingNodeName.value = false;
    console.log('saveNodeName: 节点名称未改变，取消保存。');
    return;
  }
  try {
    const response = await updateNode({
      node_id: nodeData.value.node_id,
      name: editableNodeName.value.trim(),
    });
    console.log('saveNodeName: API响应:', response);
    if (response.data.code === 200) {
      message.success('节点名称更新成功！');
      if (nodeData.value) {
        nodeData.value.name = editableNodeName.value.trim();
      }
      isEditingNodeName.value = false;
      console.log('saveNodeName: 节点名称更新成功。');
    } else {
      const errorMessage = response.data.message && response.data.message !== '操作成功'
                           ? response.data.message
                           : '更新节点名称失败。';
      message.error(errorMessage);
      console.error('saveNodeName: 更新节点名称失败，API返回:', response.data.code, response.data.message);
    }
  } catch (error) {
    console.error('saveNodeName: 更新节点名称异常:', error);
    message.error('更新节点名称异常。');
  }
};

const cancelEditNodeName = () => {
  isEditingNodeName.value = false;
  editableNodeName.value = nodeData.value?.name || '';
  console.log('cancelEditNodeName: 取消编辑节点名称。');
};

const startEditNodeDescription = () => {
  editableNodeDescription.value = nodeData.value?.description || '';
  isEditingNodeDescription.value = true;
  console.log('startEditNodeDescription: 开始编辑节点描述。');
};

const saveNodeDescription = async () => {
  console.log('saveNodeDescription: 尝试保存节点描述。');
  if (!nodeData.value) {
    console.warn('saveNodeDescription: 节点数据未加载。');
    return;
  }
  if (editableNodeDescription.value.trim() === (nodeData.value.description || '').trim()) {
    isEditingNodeDescription.value = false;
    console.log('saveNodeDescription: 节点描述未改变，取消保存。');
    return;
  }
  try {
    const response = await updateNode({
      node_id: nodeData.value.node_id,
      description: editableNodeDescription.value.trim(),
    });
    console.log('saveNodeDescription: API响应:', response);
    if (response.data.code === 200) {
      message.success('节点描述更新成功！');
      if (nodeData.value) {
        nodeData.value.description = editableNodeDescription.value.trim();
      }
      isEditingNodeDescription.value = false;
      console.log('saveNodeDescription: 节点描述更新成功。');
    } else {
      const errorMessage = response.data.message && response.data.message !== '操作成功'
                           ? response.data.message
                           : '更新节点描述失败。';
      message.error(errorMessage);
      console.error('saveNodeDescription: 更新节点描述失败，API返回:', response.data.code, response.data.message);
    }
  } catch (error) {
    console.error('saveNodeDescription: 更新节点描述异常:', error);
    message.error('更新节点描述异常。');
  }
};

const cancelEditNodeDescription = () => {
  isEditingNodeDescription.value = false;
  editableNodeDescription.value = nodeData.value?.description || '';
  console.log('cancelEditNodeDescription: 取消编辑节点描述。');
};

// --- 编辑节点信息操作 ---
const showEditNodeModal = () => {
  if (!nodeData.value) {
    message.error('节点数据未加载。');
    return;
  }
  
  editNodeForm.value = {
    name: nodeData.value.name || '',
    description: nodeData.value.description || ''
  };
  isEditNodeModalVisible.value = true;
  console.log('showEditNodeModal: 显示编辑节点信息模态框。');
};

const handleEditNodeOk = async () => {
  console.log('handleEditNodeOk: 尝试保存节点信息。');
  
  if (!nodeData.value) {
    message.error('节点数据未加载。');
    return;
  }
  
  if (!editNodeForm.value.name.trim()) {
    message.error('节点名称不能为空。');
    return;
  }
  
  // 检查是否有变化
  const nameChanged = editNodeForm.value.name.trim() !== (nodeData.value.name || '').trim();
  const descriptionChanged = editNodeForm.value.description.trim() !== (nodeData.value.description || '').trim();
  
  if (!nameChanged && !descriptionChanged) {
    message.info('节点信息未发生变化。');
    isEditNodeModalVisible.value = false;
    return;
  }
  
  editNodeLoading.value = true;
  
  try {
    const response = await updateNode({
      node_id: nodeData.value.node_id,
      name: editNodeForm.value.name.trim(),
      description: editNodeForm.value.description.trim(),
    });
    
    console.log('handleEditNodeOk: API响应:', response);
    
    if (response.data.code === 200) {
      message.success('节点信息更新成功！');
      
      // 更新本地数据
      if (nodeData.value) {
        nodeData.value.name = editNodeForm.value.name.trim();
        nodeData.value.description = editNodeForm.value.description.trim();
      }
      
      isEditNodeModalVisible.value = false;
      console.log('handleEditNodeOk: 节点信息更新成功。');
    } else {
      const errorMessage = response.data.message && response.data.message !== '操作成功'
                           ? response.data.message
                           : '更新节点信息失败。';
      message.error(errorMessage);
      console.error('handleEditNodeOk: 更新节点信息失败，API返回:', response.data.code, response.data.message);
    }
  } catch (error) {
    console.error('handleEditNodeOk: 更新节点信息异常:', error);
    message.error('更新节点信息异常。');
  } finally {
    editNodeLoading.value = false;
  }
};

const handleEditNodeCancel = () => {
  isEditNodeModalVisible.value = false;
  editNodeForm.value = {
    name: '',
    description: ''
  };
  console.log('handleEditNodeCancel: 取消编辑节点信息。');
};


// --- 节点删除操作 ---
const confirmDeleteNode = () => {
  console.log('confirmDeleteNode: 确认删除节点。');
  if (!nodeData.value) {
    console.warn('confirmDeleteNode: 节点数据未加载。');
    return;
  }

  Modal.confirm({
    title: '确认删除节点',
    content: `确定要删除节点 "${nodeData.value.name}" 吗？此操作不可逆。`,
    okText: '确认删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      console.log('confirmDeleteNode: 用户确认删除。');
      // 再次检查 nodeData.value 是否为 null，以防在异步操作期间发生变化
      if (!nodeData.value) {
        console.warn('confirmDeleteNode.onOk: nodeData.value 在回调执行时为 null。');
        message.error('节点数据已丢失，无法完成删除和跳转。');
        router.push('/graph'); // 回退到图谱列表页
        return;
      }
      try {
        const response = await deleteNode(nodeData.value!.node_id);
        console.log('confirmDeleteNode: API响应:', response);
        if (response.data.code === 200) {
          message.success(`节点 "${nodeData.value?.name}" 删除成功！`);
          // 删除成功后，跳转回图谱列表页，或者根据 graph_id 跳转回该图谱的详情页
          router.push(`/graph/${nodeData.value.graph_id}`);
          console.log(`confirmDeleteNode: 节点删除成功，已跳转到 /graph/${nodeData.value.graph_id}。`);
        } else {
          const errorMessage = response.data.message && response.data.message !== '操作成功'
                               ? response.data.message
                               : '删除节点失败。';
          message.error(errorMessage);
          console.error('confirmDeleteNode: 删除节点失败，API返回:', response.data.code, response.data.message);
        }
      }
      catch (error) {
        console.error('confirmDeleteNode: 删除节点异常:', error);
        message.error('删除节点异常。');
      }
    },
  });
};


// --- 标签管理操作 ---

const showAddTagModal = () => {
  fetchAllAvailableTags();
  selectedTagsToAdd.value = [];
  newTagName.value = '';
  isAddTagModalVisible.value = true;
  console.log('showAddTagModal: 显示添加标签模态框。');
};

const handleAddTagOk = async () => {
  console.log('handleAddTagOk: 尝试添加标签。');
  if (!nodeData.value) {
    message.error('节点数据未加载。');
    console.warn('handleAddTagOk: 节点数据未加载。');
    return;
  }

  let tagIdsToProcess: number[] = [...selectedTagsToAdd.value];

  if (newTagName.value.trim()) {
    console.log('handleAddTagOk: 尝试创建新标签:', newTagName.value.trim());
    try {
      const createTagResponse = await createTag(newTagName.value.trim());
      console.log('handleAddTagOk: createTag API响应:', createTagResponse);
      if (createTagResponse.data.code === 200 && createTagResponse.data.data) {
        tagIdsToProcess.push(createTagResponse.data.data.tagId);
        message.success(`新标签 "${newTagName.value.trim()}" 创建成功。`);
        fetchAllAvailableTags(); // 创建新标签后刷新可用标签列表
        console.log('handleAddTagOk: 新标签创建成功。');
      } else {
        const errorMessage = createTagResponse.data.message && createTagResponse.data.message !== '操作成功'
                             ? createTagResponse.data.message
                             : '创建新标签失败。';
        message.error(errorMessage);
        isAddTagModalVisible.value = false;
        console.error('handleAddTagOk: 创建新标签失败，API返回:', createTagResponse.data.code, createTagResponse.data.message);
        return;
      }
    } catch (error) {
      console.error('handleAddTagOk: 创建新标签异常:', error);
      message.error('创建新标签异常。');
      isAddTagModalVisible.value = false;
      return;
    }
  }

  for (const tagId of tagIdsToProcess) {
    // 检查标签是否已存在于当前节点
    if (!nodeData.value.tags?.some(t => t.tag_id === tagId)) {
      console.log('handleAddTagOk: 尝试添加标签到节点:', tagId);
      try {
        const addTagResponse = await addTagToNode({ node_id: nodeData.value.node_id, tag_id: tagId });
        console.log('handleAddTagOk: addTagToNode API响应:', addTagResponse);
        if (addTagResponse.data.code === 200) {
          const addedTag = availableTags.value.find(t => t.tagId === tagId);
          if (addedTag && nodeData.value.tags) {
            nodeData.value.tags.push({ tag_id: addedTag.tagId, name: addedTag.tagName });
            message.success(`标签 "${addedTag.tagName}" 添加成功。`);
            console.log(`handleAddTagOk: 标签 "${addedTag.tagName}" 添加成功。`);
          }
        } else {
          const errorMessage = addTagResponse.data.message && addTagResponse.data.message !== '操作成功'
                               ? addTagResponse.data.message // <-- 修复点：使用 addTagResponse.data.message
                               : `添加标签 ${tagId} 失败。`;
          message.error(errorMessage);
          console.error(`handleAddTagOk: 添加标签 ${tagId} 失败，API返回:`, addTagResponse.data.code, addTagResponse.data.message);
        }
      } catch (error) {
        console.error(`handleAddTagOk: 添加标签 ${tagId} 到节点异常:`, error);
        message.error(`添加标签 ${tagId} 异常。`);
      }
    } else {
      const existingTag = availableTags.value.find(t => t.tagId === tagId);
      if (existingTag) {
        message.info(`标签 "${existingTag.tagName}" 已存在于此节点。`);
        console.log(`handleAddTagOk: 标签 "${existingTag.tagName}" 已存在于此节点。`);
      }
    }
  }

  fetchRelatedContent(); // 标签更新后刷新相关内容
  isAddTagModalVisible.value = false;
  console.log('handleAddTagOk: 标签添加完成，模态框关闭。');
};

const handleAddTagCancel = () => {
  isAddTagModalVisible.value = false;
  selectedTagsToAdd.value = [];
  newTagName.value = '';
  console.log('handleAddTagCancel: 取消添加标签。');
};

const confirmRemoveTag = (tagId: number) => {
  console.log('confirmRemoveTag: 确认移除标签。');
  if (!nodeData.value) {
    console.warn('confirmRemoveTag: 节点数据未加载。');
    return;
  }

  const tagName = nodeData.value.tags?.find(t => t.tag_id === tagId)?.name || '未知标签';

  Modal.confirm({
    title: '确认删除',
    content: `确定要从节点中移除标签 "${tagName}" 吗？`,
    okText: '确认',
    cancelText: '取消',
    onOk: async () => {
      console.log('confirmRemoveTag: 用户确认移除标签。');
      try {
        const response = await removeTagFromNode({ node_id: nodeData.value!.node_id, tag_id: tagId });
        console.log('confirmRemoveTag: API响应:', response);
        if (response.data.code === 200) {
          message.success(`标签 "${tagName}" 移除成功！`);
          if (nodeData.value) {
            nodeData.value.tags = nodeData.value.tags?.filter(t => t.tag_id !== tagId);
          }
          fetchRelatedContent(); // 标签移除后刷新相关内容
          console.log(`confirmRemoveTag: 标签 "${tagName}" 移除成功。`);
        } else {
          const errorMessage = response.data.message && response.data.message !== '操作成功'
                               ? response.data.message
                               : '移除标签失败。';
          message.error(errorMessage);
          console.error('confirmRemoveTag: 移除标签失败，API返回:', response.data.code, response.data.message);
        }
      } catch (error) {
        console.error('confirmRemoveTag: 移除标签异常:', error);
        message.error('移除标签异常。');
      }
    },
  });
};

// --- 其他操作 ---

const onTabChange = (key: string) => {
  console.log('onTabChange: 标签页切换到:', key);
  // 保持空，因为智能建议需要手动点击生成
};

const goToArticleDetail = (articleId: number) => {
  router.push(`/articles/${articleId}`);
  console.log('goToArticleDetail: 跳转到文章详情:', articleId);
};

const goToProblemDetail = (problemId: number) => {
  router.push(`/problems/${problemId}`);
  console.log('goToProblemDetail: 跳转到题目详情:', problemId);
};

const goToNode = (nodeId: number) => {
  router.push(`/node/${nodeId}`);
  console.log('goToNode: 跳转到节点:', nodeId);
};

const handleArticlePageChange = (page: number, pageSize: number) => {
  articlesPagination.value.current = page;
  articlesPagination.value.pageSize = pageSize;
  fetchRelatedContent();
  console.log('handleArticlePageChange: 文章分页改变，当前页:', page, '每页大小:', pageSize);
};

const handleProblemPageChange = (page: number, pageSize: number) => {
  problemsPagination.value.current = page;
  problemsPagination.value.pageSize = pageSize;
  fetchRelatedContent();
  console.log('handleProblemPageChange: 题目分页改变，当前页:', page, '每页大小:', pageSize);
};

// --- 生命周期钩子 ---
onMounted(() => {
  console.log('onMounted: 组件已挂载。');
  // 仅检查 node_id 是否有效
  if (!props.node_id || isNaN(nodeId.value)) {
    message.error('URL中缺少有效的节点ID，无法加载节点详情。');
    router.push('/graph');
    console.log('onMounted: 无效的节点ID，已重定向到 /graph。');
    return;
  }
  // 如果 node_id 有效，则获取数据
  fetchNodeDetails(nodeId.value);
});

// 监听 props.node_id 的变化，以便在路由参数变化时重新加载数据
watch(() => props.node_id, (newNodeIdStr) => {
  console.log('watch: props.node_id 变化:', newNodeIdStr);
  const newNodeId = Number(newNodeIdStr);
  if (!newNodeIdStr || isNaN(newNodeId)) {
    message.error('URL中缺少有效的节点ID，无法加载节点详情。');
    router.push('/graph');
    console.log('watch: 无效的节点ID，已重定向到 /graph。');
    return;
  }
  fetchNodeDetails(newNodeId);
}, { immediate: false }); // immediate 设置为 false，因为 onMounted 已经处理了首次加载

// 监听 nodeData 的变化，当节点详情加载完成后或标签更新后，触发相关内容的加载
watch(nodeData, (newValue) => {
  console.log('watch: nodeData 变化:', newValue);
  if (newValue) {
    // 重置分页到第一页，并重新获取相关内容
    articlesPagination.value.current = 1;
    problemsPagination.value.current = 1;
    fetchRelatedContent();
  }
}, { deep: true }); // 使用 deep watch 监听 nodeData 内部（如 tags 数组）的变化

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
</script>

<style scoped>
.sidebar-card, .main-content-card {
  height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
}

.sidebar-card :deep(.ant-card-body) {
  flex: 1;
  overflow-y: auto;
}

.main-content-card :deep(.ant-card-body) {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.tags-section {
  margin-top: 20px;
}

.tags-section h3 {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
}

.content-list {
  margin-top: 15px;
}

.content-list :deep(.ant-list-item-meta-title > a) {
  color: #1890ff;
}

.content-list :deep(.ant-list-item-meta-title > a:hover) {
  text-decoration: underline;
}

.ant-descriptions-item label {
    font-weight: 500;
    color: rgba(0, 0, 0, 0.85);
}

.ant-descriptions-item-content {
    color: rgba(0, 0, 0, 0.65);
}

.ant-tag {
  cursor: default;
}

/* Markdown样式 */
.markdown-preview,
.markdown-content {
  line-height: 1.6;
  color: #333;
}

.markdown-preview h1,
.markdown-content h1 {
  font-size: 1.5em;
  margin: 16px 0 8px 0;
  color: #1890ff;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 8px;
}

.markdown-preview h2,
.markdown-content h2 {
  font-size: 1.3em;
  margin: 14px 0 6px 0;
  color: #52c41a;
}

.markdown-preview h3,
.markdown-content h3 {
  font-size: 1.1em;
  margin: 12px 0 4px 0;
  color: #faad14;
}

.markdown-preview p,
.markdown-content p {
  margin: 8px 0;
}

.markdown-preview ul,
.markdown-content ul,
.markdown-preview ol,
.markdown-content ol {
  margin: 8px 0;
  padding-left: 20px;
}

.markdown-preview li,
.markdown-content li {
  margin: 4px 0;
}

.markdown-preview code,
.markdown-content code {
  background-color: #f5f5f5;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 0.9em;
}

.markdown-preview pre,
.markdown-content pre {
  background-color: #f5f5f5;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 12px 0;
}

.markdown-preview blockquote,
.markdown-content blockquote {
  border-left: 4px solid #1890ff;
  margin: 12px 0;
  padding-left: 16px;
  color: #666;
  font-style: italic;
}

.markdown-preview table,
.markdown-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 12px 0;
}

.markdown-preview th,
.markdown-content th,
.markdown-preview td,
.markdown-content td {
  border: 1px solid #d9d9d9;
  padding: 8px 12px;
  text-align: left;
}

.markdown-preview th,
.markdown-content th {
  background-color: #fafafa;
  font-weight: 600;
}

.description-section {
  margin-top: 20px;
}

.description-section h3 {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
}

.description-content {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  padding: 12px;
  background-color: #fafafa;
}

.markdown-content {
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 代码块包装器样式 */
.markdown-content :deep(.code-block-wrapper) {
  margin: 20px 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  background: #1e293b;
  border: 1px solid #334155;
}

.markdown-content :deep(.code-block-header) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(135deg, #334155 0%, #475569 100%);
  border-bottom: 1px solid #475569;
}

.markdown-content :deep(.code-language) {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.markdown-content :deep(.copy-button) {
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

.markdown-content :deep(.copy-button:hover) {
  background: #475569;
  border-color: #94a3b8;
  color: #e2e8f0;
  transform: translateY(-1px);
}

.markdown-content :deep(.copy-button:active) {
  transform: translateY(0);
}

/* 代码块样式 */
.markdown-content :deep(.code-block) {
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

.markdown-content pre {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border: 1px solid #d1d5db;
  border-radius: 12px;
  padding: 20px;
  overflow-x: auto;
  margin: 20px 0;
  font-family: 'JetBrains Mono', 'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.6;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  position: relative;
}

.markdown-content pre::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4);
  border-radius: 12px 12px 0 0;
}

.markdown-content code {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  padding: 3px 8px;
  border-radius: 6px;
  font-family: 'JetBrains Mono', 'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  font-weight: 500;
  color: #475569;
  border: 1px solid #cbd5e1;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.markdown-content pre code {
  background: transparent;
  padding: 0;
  border-radius: 0;
  border: none;
  box-shadow: none;
  color: inherit;
  font-weight: normal;
}

/* 标题样式 */
.markdown-content h1 {
  font-size: 1.8em;
  margin: 24px 0 16px 0;
  color: #1890ff;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 8px;
}

.markdown-content h2 {
  font-size: 1.5em;
  margin: 20px 0 12px 0;
  color: #52c41a;
}

.markdown-content h3 {
  font-size: 1.3em;
  margin: 16px 0 8px 0;
  color: #faad14;
}

.markdown-content h4 {
  font-size: 1.1em;
  margin: 12px 0 6px 0;
  color: #722ed1;
}

/* 段落和列表样式 */
.markdown-content p {
  margin: 12px 0;
  line-height: 1.6;
  color: #333;
}

.markdown-content ul, .markdown-content ol {
  margin: 12px 0;
  padding-left: 24px;
}

.markdown-content li {
  margin: 6px 0;
  line-height: 1.5;
}

/* 引用样式 */
.markdown-content blockquote {
  border-left: 4px solid #1890ff;
  margin: 16px 0;
  padding: 12px 16px;
  color: #666;
  font-style: italic;
  background-color: #f9f9f9;
  border-radius: 0 6px 6px 0;
}

/* 强调样式 */
.markdown-content strong {
  font-weight: 600;
  color: #1890ff;
}

.markdown-content em {
  font-style: italic;
  color: #52c41a;
}

/* 代码高亮主题 - 现代暗色主题 */
.markdown-content :deep(.hljs) {
  background: #1e293b !important;
  color: #e2e8f0 !important;
  border-radius: 8px;
  padding: 20px !important;
}

.markdown-content :deep(.hljs-keyword) {
  color: #f472b6 !important;
  font-weight: 600;
}

.markdown-content :deep(.hljs-string) {
  color: #34d399 !important;
}

.markdown-content :deep(.hljs-comment) {
  color: #64748b !important;
  font-style: italic;
  opacity: 0.8;
}

.markdown-content :deep(.hljs-number) {
  color: #fbbf24 !important;
}

.markdown-content :deep(.hljs-function) {
  color: #60a5fa !important;
  font-weight: 500;
}

.markdown-content :deep(.hljs-variable) {
  color: #e2e8f0 !important;
}

.markdown-content :deep(.hljs-built_in) {
  color: #a78bfa !important;
}

.markdown-content :deep(.hljs-title) {
  color: #60a5fa !important;
  font-weight: 600;
}

.markdown-content :deep(.hljs-params) {
  color: #e2e8f0 !important;
}

.markdown-content :deep(.hljs-attr) {
  color: #fbbf24 !important;
}

.markdown-content :deep(.hljs-operator) {
  color: #f472b6 !important;
}

.markdown-content :deep(.hljs-punctuation) {
  color: #94a3b8 !important;
}

/* 代码块滚动条样式 */
.markdown-content :deep(pre::-webkit-scrollbar) {
  height: 8px;
}

.markdown-content :deep(pre::-webkit-scrollbar-track) {
  background: #334155;
  border-radius: 4px;
}

.markdown-content :deep(pre::-webkit-scrollbar-thumb) {
  background: #64748b;
  border-radius: 4px;
}

.markdown-content :deep(pre::-webkit-scrollbar-thumb:hover) {
  background: #94a3b8;
}

/* 行内代码样式 */
.markdown-content :deep(code:not(.hljs)) {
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

/* 智能建议样式 */
.smart-advice-container {
  padding: 20px;
}

.smart-advice-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.smart-advice-header h3 {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1890ff;
  font-size: 18px;
  font-weight: 600;
}

.smart-advice-content {
  padding: 0;
}

.empty-advice {
  padding: 40px 20px;
  text-align: center;
}

.advice-section h4,
.neighbors-section h4 {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1890ff;
  font-size: 16px;
  font-weight: 600;
}


.neighbor-nodes {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.neighbor-node-btn {
  border-radius: 20px;
  height: 36px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s ease;
  border: 1px solid #d9d9d9;
  background: #fff;
  color: #1890ff;
}

.neighbor-node-btn:hover {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}
</style>
