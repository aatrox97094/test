<template>
  <div class="graph-page-layout">
    <aside class="graph-sidebar">
      <div class="sidebar-header">
        <h3>知识图谱</h3>
        <a-button type="primary" size="small" @click="showCreateGraphModal">
          <template #icon><PlusOutlined /></template>
          创建图谱
        </a-button>
      </div>
      
      <!-- 添加标签页 -->
      <a-tabs v-model:activeKey="activeTab" class="graph-tabs">
        <a-tab-pane key="official" tab="官方图谱">
          <a-list
            item-layout="horizontal"
            :data-source="officialGraphList"
            :loading="officialGraphListLoading"
            class="graph-list"
          >
            <template #renderItem="{ item }">
              <a-list-item
                :class="{ 'list-item-active': selectedGraphId === item.graph_id }"
                @click="selectGraph(item)"
              >
                <a-list-item-meta>
                  <template #title>
                    <a href="javascript:;">{{ item.name }}</a>
                  </template>
                  <template #description>
                    <a-tooltip 
                      :title="item.description || '暂无描述'" 
                      placement="topLeft"
                      :mouseEnterDelay="0.5"
                    >
                      <span class="list-description">
                        {{ truncateDescription(item.description || '暂无描述', 30) }}
                      </span>
                    </a-tooltip>
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
            <template #emptyText>
              <a-empty description="暂无官方图谱" />
            </template>
          </a-list>
        </a-tab-pane>
        
        <a-tab-pane key="my" tab="我的图谱">
          <a-list
            item-layout="horizontal"
            :data-source="myGraphList"
            :loading="myGraphListLoading"
            class="graph-list"
          >
            <template #renderItem="{ item }">
              <a-list-item
                :class="{ 'list-item-active': selectedGraphId === item.graph_id }"
                @click="selectGraph(item)"
              >
                <a-list-item-meta>
                  <template #title>
                    <a href="javascript:;">{{ item.name }}</a>
                  </template>
                  <template #description>
                    <a-tooltip 
                      :title="item.description || '暂无描述'" 
                      placement="topLeft"
                      :mouseEnterDelay="0.5"
                    >
                      <span class="list-description">
                        {{ truncateDescription(item.description || '暂无描述', 30) }}
                      </span>
                    </a-tooltip>
                  </template>
                </a-list-item-meta>
                <template #actions>
                  <a-dropdown>
                    <a class="ant-dropdown-link" @click.prevent>
                      <EllipsisOutlined />
                    </a>
                    <template #overlay>
                      <a-menu>
                        <a-menu-item @click="showEditGraphModal(item)">修改</a-menu-item>
                        <a-menu-item @click="confirmDeleteGraph(item.graph_id)">删除</a-menu-item>
                      </a-menu>
                    </template>
                  </a-dropdown>
                </template>
              </a-list-item>
            </template>
            <template #emptyText>
              <a-empty description="暂无图谱，快去创建一个吧！" />
            </template>
          </a-list>
        </a-tab-pane>
      </a-tabs>
    </aside>

    <div class="graph-main-content">
      <a-spin :spinning="graphDetailsLoading">
        <a-card v-if="selectedGraph" class="graph-display-card">
          <template #title>
            <div class="card-title-with-icon">
              <PartitionOutlined style="margin-right: 8px;" />
              <div class="title-content">
                <span class="graph-name">{{ selectedGraph.name }}</span>
                <a-tooltip 
                  :title="selectedGraph?.description || '暂无描述'" 
                  placement="bottomLeft"
                  :mouseEnterDelay="0.5"
                >
                  <span class="graph-description">
                    {{ truncateDescription(selectedGraph?.description || '暂无描述', 50) }}
                  </span>
                </a-tooltip>
              </div>
            </div>
          </template>
          <template #extra>
            <a-space v-if="!isOfficialGraph">
              <a-button type="primary" @click="showCreateNodeModal">
                <PlusOutlined />创建节点
              </a-button>
              <a-button @click="showManageNodesModal">
                <BranchesOutlined />管理节点
              </a-button>
              <a-button @click="showManageRelationshipsModal">
                <NodeExpandOutlined />管理关系
              </a-button>
              <a-button @click="showImportTextbookModal" type="dashed">
                <FileTextOutlined />导入教材
              </a-button>
            </a-space>
            <span v-else class="official-graph-tip">
              <a-tag color="blue">官方图谱 - 只读模式</a-tag>
            </span>
          </template>

          <div class="knowledge-graph-visualization">
            <GraphVisualization
              :graphNodes="currentGraphData ? currentGraphData.nodes.map(node => ({
                ...node,
                node_id: node.node_id.toString()
              })) : []"
              :graphRelationships="currentGraphData ? currentGraphData.relationships.map(rel => ({
                ...rel,
                parent_id: rel.parent_id.toString(),
                child_id: rel.child_id.toString()
              })) : []"
              :selectedGraphId="selectedGraphId"
            />
          </div>
        </a-card>
        <a-empty v-else description="请从左侧选择一个知识图谱或创建新图谱" class="no-graph-selected" />
      </a-spin>
    </div>

    <a-modal
      v-model:open="isCreateGraphModalVisible"
      title="创建新知识图谱"
      @ok="handleCreateGraphOk"
      :confirm-loading="createGraphLoading"
      @cancel="handleCreateGraphCancel"
    >
      <a-form
        ref="createGraphFormRef"
        :model="createGraphFormState"
        :rules="createGraphRules"
        layout="vertical"
      >
        <a-form-item label="图谱名称" name="name">
          <a-input v-model:value="createGraphFormState.name" placeholder="请输入图谱名称" />
        </a-form-item>
        <a-form-item label="图谱描述" name="description">
          <a-textarea v-model:value="createGraphFormState.description" :rows="4" placeholder="请输入图谱描述（可选）" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="isEditGraphModalVisible"
      title="修改知识图谱信息"
      @ok="handleEditGraphOk"
      :confirm-loading="editGraphLoading"
      @cancel="handleEditGraphCancel"
    >
      <a-form
        ref="editGraphFormRef"
        :model="editGraphFormState"
        :rules="editGraphRules"
        layout="vertical"
      >
        <a-form-item label="图谱名称" name="name">
          <a-input v-model:value="editGraphFormState.name" placeholder="请输入图谱名称" />
        </a-form-item>
        <a-form-item label="图谱描述" name="description">
          <a-textarea v-model:value="editGraphFormState.description" :rows="4" placeholder="请输入图谱描述（可选）" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="isCreateNodeModalVisible"
      title="创建新节点"
      @ok="handleCreateNodeOk"
      :confirm-loading="createNodeLoading"
      @cancel="handleCreateNodeCancel"
    >
      <a-form
        ref="createNodeFormRef"
        :model="createNodeFormState"
        :rules="createNodeRules"
        layout="vertical"
      >
        <a-form-item label="节点名称" name="name">
          <a-input v-model:value="createNodeFormState.name" placeholder="请输入节点名称" />
        </a-form-item>
        <a-form-item label="节点描述" name="description">
          <a-textarea v-model:value="createNodeFormState.description" :rows="3" placeholder="请输入节点描述（可选）" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="isEditNodeModalVisible"
      title="修改节点信息"
      @ok="handleEditNodeOk"
      :confirm-loading="editNodeLoading"
      @cancel="handleEditNodeCancel"
    >
      <a-form
        ref="editNodeFormRef"
        :model="editNodeFormState"
        :rules="editNodeRules"
        layout="vertical"
      >
        <a-form-item label="节点名称" name="name">
          <a-input v-model:value="editNodeFormState.name" placeholder="请输入节点名称" />
        </a-form-item>
        <a-form-item label="节点描述" name="description">
          <a-textarea v-model:value="editNodeFormState.description" :rows="3" placeholder="请输入节点描述（可选）" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="isManageNodesModalVisible"
      title="管理节点"
      :footer="null"
      width="80%"
      @cancel="handleManageNodesCancel"
    >
      <a-table
        :columns="nodeColumns"
        :data-source="currentGraphData?.nodes"
        :loading="graphDetailsLoading"
        row-key="node_id"
        :pagination="false"
        size="small"
        class="nodes-table"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'description'">
            <span>{{ record.description || '暂无描述' }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="showEditNodeModal(record)">修改</a-button>
              <a-popconfirm
                title="确定删除此节点吗？相关关系也将被删除！"
                ok-text="是"
                cancel-text="否"
                @confirm="confirmDeleteNode(record.node_id)"
              >
                <a-button type="link" size="small" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
        <template #emptyText>
          <a-empty description="当前图谱暂无节点" />
        </template>
      </a-table>
    </a-modal>

    <a-modal
      v-model:open="isManageRelationshipsModalVisible"
      title="管理关系"
      :footer="null"
      width="80%"
      @cancel="handleManageRelationshipsCancel"
    >
      <a-button type="primary" size="small" style="margin-bottom: 16px;" @click="showCreateRelationshipModal">
        <PlusOutlined />创建关系
      </a-button>
      <a-table
        :columns="relationshipColumns"
        :data-source="currentGraphData?.relationships"
        :loading="graphDetailsLoading"
        row-key="rel_id"
        :pagination="false"
        size="small"
        class="relationships-table"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'source_name'">
            {{ getNodeNameById(record.parent_id) }}
          </template>
          <template v-else-if="column.key === 'target_name'">
            {{ getNodeNameById(record.child_id) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-popconfirm
              title="确定删除此关系吗？"
              ok-text="是"
              cancel-text="否"
              @confirm="confirmDeleteRelationship(record.rel_id)"
            >
              <a-button type="link" size="small" danger>删除</a-button>
            </a-popconfirm>
          </template>
        </template>
        <template #emptyText>
          <a-empty description="当前图谱暂无关系" />
        </template>
      </a-table>
    </a-modal>

    <a-modal
      v-model:open="isCreateRelationshipModalVisible"
      title="创建新关系"
      @ok="handleCreateRelationshipOk"
      :confirm-loading="createRelationshipLoading"
      @cancel="handleCreateRelationshipCancel"
    >
      <a-form
        ref="createRelationshipFormRef"
        :model="createRelationshipFormState"
        :rules="createRelationshipRules"
        layout="vertical"
      >
        <a-form-item label="源节点" name="parent_id">
          <a-select
            v-model:value="createRelationshipFormState.parent_id"
            placeholder="请选择源节点"
            show-search
            :filter-option="filterNodeOption"
          >
            <a-select-option
              v-for="node in currentGraphData?.nodes"
              :key="node.node_id"
              :value="node.node_id"
            >
              {{ node.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="目标节点" name="child_id">
          <a-select
            v-model:value="createRelationshipFormState.child_id"
            placeholder="请选择目标节点"
            show-search
            :filter-option="filterNodeOption"
          >
            <a-select-option
              v-for="node in currentGraphData?.nodes"
              :key="node.node_id"
              :value="node.node_id"
              :disabled="node.node_id === createRelationshipFormState.parent_id"
            >
              {{ node.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 导入教材模态框 -->
    <a-modal
      v-model:open="isImportTextbookModalVisible"
      title="导入教材"
      width="800px"
      @ok="handleImportTextbookOk"
      :confirm-loading="importTextbookLoading"
      @cancel="handleImportTextbookCancel"
    >
      <div class="import-textbook-container">
        <a-steps :current="importStep" class="import-steps">
          <a-step title="上传文件" />
          <a-step title="提取文本" />
          <a-step title="生成图谱" />
          <a-step title="完成导入" />
        </a-steps>

        <div class="import-content">
          <!-- 步骤1: 上传文件 -->
          <div v-if="importStep === 0" class="upload-section">
            <a-upload-dragger
              v-model:fileList="fileList"
              :before-upload="beforeUpload"
              :remove="handleRemove"
              accept=".doc,.docx,.txt"
              :multiple="false"
              class="upload-dragger"
            >
              <p class="ant-upload-drag-icon">
                <FileTextOutlined style="font-size: 48px; color: #1890ff;" />
              </p>
              <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p class="ant-upload-hint">
                支持 Word 文档 (.doc, .docx) 和文本文件 (.txt)
              </p>
            </a-upload-dragger>
          </div>

          <!-- 步骤2: 提取文本 -->
          <div v-if="importStep === 1" class="text-extraction-section">
            <a-spin :spinning="textExtractionLoading" tip="正在提取文本内容...">
              <div class="extracted-text-preview">
                <h4>提取的文本内容预览：</h4>
                <div class="text-preview">
                  {{ extractedText.substring(0, 500) }}{{ extractedText.length > 500 ? '...' : '' }}
                </div>
                <div class="text-stats">
                  <a-statistic title="文本长度" :value="extractedText.length" suffix="字符" />
                </div>
              </div>
            </a-spin>
          </div>

          <!-- 步骤3: 生成图谱 -->
          <div v-if="importStep === 2" class="graph-generation-section">
            <a-spin :spinning="graphGenerationLoading" tip="正在使用AI生成知识图谱...">
              <div class="generation-progress">
                <h4>AI正在分析文本并生成知识图谱...</h4>
                <a-progress 
                  :percent="generationProgress" 
                  :status="generationProgress === 100 ? 'success' : 'active'"
                />
                <div class="generation-log" ref="logContainer">
                  <div v-for="(log, index) in generationLogs" :key="index" class="log-item">
                    {{ log }}
                  </div>
                </div>
                <div class="debug-actions" style="margin-top: 20px;">
                  <a-button @click="testQuickGeneration" :disabled="graphGenerationLoading">
                    快速测试（模拟）
                  </a-button>
                  <a-button @click="clearLogs" type="link" style="margin-left: 10px;">
                    清空日志
                  </a-button>
                </div>
              </div>
            </a-spin>
          </div>

          <!-- 步骤4: 完成导入 -->
          <div v-if="importStep === 3" class="completion-section">
            <a-result
              status="success"
              title="教材导入成功！"
              :sub-title="`成功生成了 ${generatedNodes.length} 个节点和 ${generatedRelationships.length} 个关系`"
            >
              <template #extra>
                <a-button type="primary" @click="viewGeneratedGraph">
                  查看生成的知识图谱
                </a-button>
                <a-button @click="resetImportProcess">
                  重新导入
                </a-button>
              </template>
            </a-result>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue';
import { message, Modal } from 'ant-design-vue';
import {
  PlusOutlined,
  PartitionOutlined,
  BranchesOutlined,
  NodeExpandOutlined,
  EllipsisOutlined,
  FileTextOutlined
} from '@ant-design/icons-vue';
import type { FormInstance } from 'ant-design-vue';

// 引入 API
import {
  getGraphList,
  createGraph,
  getGraphDetails,
  deleteGraph,
  updateGraph,
  createNode,
  updateNode,
  deleteNode,
  createRelationship,
  deleteRelationship,
} from '@/api/graph.ts'; // 确保路径正确
import type {
  CreateGraphParams,
  UpdateGraphParams,
  CreateNodeParams,
  UpdateNodeParams,
  CreateRelationshipParams,
} from '@/api/graph.ts'; // 确保路径正确

// 引入 Pinia store
import { useAuthStore } from '@/store/auth.ts';

// 导入 D3 可视化组件
import GraphVisualization from '@/components/GraphVisualization.vue';

// --- 类型定义 ---
interface GraphItem {
  graph_id: number;
  name: string;
  description: string | null;
  user_id: number;
}

// 移除了 children 属性，因为 GraphVisualization 会根据 relationships 动态计算
interface GraphNode {
  node_id: number;
  name: string;
  description: string;
  tags: { tag_id: number; name: string }[];
}

interface GraphRelationship {
  rel_id: number;
  parent_id: number;
  child_id: number;
}

interface FullGraphDetails {
  graph_id: number;
  user_id: number;
  name: string;
  description: string | null;
  nodes: GraphNode[];
  relationships: GraphRelationship[];
}

// --- Pinia Store ---
const authStore = useAuthStore();
const currentUserId = computed(() => authStore.user?.userId);

// 判断当前选中的图谱是否为官方图谱
const isOfficialGraph = computed(() => {
  if (!selectedGraph.value) return false;
  // 如果当前用户是admin（id=1），那么admin的图谱不在官方图谱列表中，所以不是官方图谱
  if (currentUserId.value === 1) {
    return false;
  }
  // 对于其他用户，如果选中的图谱在官方图谱列表中，则是官方图谱
  return officialGraphList.value.some(graph => graph.graph_id === selectedGraph.value?.graph_id);
});

// --- 响应式数据 ---
const activeTab = ref('official'); // 当前激活的标签页，初始显示官方图谱
const officialGraphList = ref<GraphItem[]>([]); // 官方图谱列表
const officialGraphListLoading = ref(false); // 官方图谱加载状态
const myGraphList = ref<GraphItem[]>([]); // 我的图谱列表
const myGraphListLoading = ref(false); // 我的图谱加载状态
const selectedGraphId = ref<number | null>(null); // 当前选中的图谱ID
const selectedGraph = ref<GraphItem | null>(null); // 当前选中的图谱对象（用于侧边栏高亮）
const currentGraphData = ref<FullGraphDetails | null>(null); // 当前显示图谱的完整数据（节点和关系）
const graphDetailsLoading = ref(false); // 加载图谱详情的loading

// 创建图谱模态框
const isCreateGraphModalVisible = ref(false);
const createGraphLoading = ref(false);
const createGraphFormRef = ref<FormInstance>();
interface CreateGraphFormState {
  name: string;
  description: string;
}
const createGraphFormState = reactive<CreateGraphFormState>({
  name: '',
  description: '',
});
const createGraphRules = {
  name: [{ required: true, message: '请输入图谱名称', trigger: 'blur' }],
};

// 修改图谱模态框
const isEditGraphModalVisible = ref(false);
const editGraphLoading = ref(false);
const editGraphFormRef = ref<FormInstance>();
interface EditGraphFormState {
  graph_id: number | undefined;
  name: string;
  description: string;
}
const editGraphFormState = reactive<EditGraphFormState>({
  graph_id: undefined,
  name: '',
  description: '',
});
const editGraphRules = {
  name: [{ required: true, message: '请输入图谱名称', trigger: 'blur' }],
};

// 创建节点模态框
const isCreateNodeModalVisible = ref(false);
const createNodeLoading = ref(false);
const createNodeFormRef = ref<FormInstance>();
interface CreateNodeFormState {
  name: string;
  description: string;
}
const createNodeFormState = reactive<CreateNodeFormState>({
  name: '',
  description: '',
});
const createNodeRules = {
  name: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
};

// 修改节点模态框
const isEditNodeModalVisible = ref(false);
const editNodeLoading = ref(false);
const editNodeFormRef = ref<FormInstance>();
interface EditNodeFormState {
  node_id: number | undefined;
  name: string;
  description: string;
}
const editNodeFormState = reactive<EditNodeFormState>({
  node_id: undefined,
  name: '',
  description: '',
});
const editNodeRules = {
  name: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
};

// 管理节点模态框
const isManageNodesModalVisible = ref(false);
const nodeColumns = [
  { title: 'ID', dataIndex: 'node_id', key: 'node_id', width: 60 },
  { title: '名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '描述', dataIndex: 'description', key: 'description' },
  { title: '操作', key: 'action', width: 120 },
];

// 管理关系模态框
const isManageRelationshipsModalVisible = ref(false);
const relationshipColumns = [
  { title: 'ID', dataIndex: 'rel_id', key: 'rel_id', width: 60 },
  { title: '源节点', key: 'source_name' },
  { title: '目标节点', key: 'target_name' },
  { title: '操作', key: 'action', width: 80 },
];

// 创建关系模态框
const isCreateRelationshipModalVisible = ref(false);
const createRelationshipLoading = ref(false);
const createRelationshipFormRef = ref<FormInstance>();

// 导入教材相关变量
const isImportTextbookModalVisible = ref(false);
const importTextbookLoading = ref(false);
const importStep = ref(0);
const fileList = ref([]);
const extractedText = ref('');
const textExtractionLoading = ref(false);
const graphGenerationLoading = ref(false);
const generationProgress = ref(0);
const generationLogs = ref<string[]>([]);
const generatedNodes = ref<any[]>([]);
const generatedRelationships = ref<any[]>([]);
const logContainer = ref<HTMLElement>();
interface CreateRelationshipFormState {
  parent_id: number | undefined;
  child_id: number | undefined;
}
const createRelationshipFormState = reactive<CreateRelationshipFormState>({
  parent_id: undefined,
  child_id: undefined,
});
const createRelationshipRules = {
  parent_id: [{ required: true, message: '请选择源节点', trigger: 'change' }],
  child_id: [
    { required: true, message: '请选择目标节点', trigger: 'change' },
    {
      validator: (_rule: any, value: number) => {
        if (value && value === createRelationshipFormState.parent_id) {
          return Promise.reject('源节点和目标节点不能相同！');
        }
        return Promise.resolve();
      },
      trigger: 'change',
    },
  ],
};

// --- 方法 ---

/**
 * 截断描述文本
 */
const truncateDescription = (text: string, maxLength: number): string => {
  if (!text || text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
};

/**
 * 获取官方图谱列表（用户ID为1）
 */
async function fetchOfficialGraphList() {
  officialGraphListLoading.value = true;
  try {
    const res = await getGraphList(1); // 获取用户ID为1的图谱
    if (res.data.code === 200 && res.data.data) {
      // 如果当前登录用户是admin（id=1），则不显示在官方图谱中，因为会在"我的图谱"中显示
      if (currentUserId.value === 1) {
        officialGraphList.value = [];
        console.log('fetchOfficialGraphList: 当前用户是admin，官方图谱列表为空（避免重复显示）');
      } else {
        officialGraphList.value = res.data.data.map((item: any) => ({
          graph_id: item.graph_id,
          name: item.name,
          description: item.description === undefined ? null : item.description,
          user_id: item.user_id,
        })) as GraphItem[];
        console.log('fetchOfficialGraphList: 官方图谱列表获取成功:', officialGraphList.value);
      }
      
      // 如果当前没有选中图谱且官方图谱有数据，默认选中第一个官方图谱
      if (!selectedGraphId.value && officialGraphList.value.length > 0) {
        console.log('自动选择第一个官方图谱:', officialGraphList.value[0]);
        selectGraph(officialGraphList.value[0]);
      }
    } else {
      console.log('官方图谱列表为空或获取失败');
      officialGraphList.value = [];
    }
  } catch (error: any) {
    console.error('Error fetching official graph list:', error);
    // 不显示错误消息，因为官方图谱可能不存在
    officialGraphList.value = [];
  } finally {
    officialGraphListLoading.value = false;
  }
}

/**
 * 获取我的图谱列表
 */
async function fetchMyGraphList() {
  if (!currentUserId.value) {
    console.log('用户未登录，无法获取我的图谱列表');
    return;
  }
  myGraphListLoading.value = true;
  try {
    const res = await getGraphList(currentUserId.value);
    if (res.data.code === 200 && res.data.data) {
      myGraphList.value = res.data.data.map((item: any) => ({
        graph_id: item.graph_id,
        name: item.name,
        description: item.description === undefined ? null : item.description,
        user_id: item.user_id,
      })) as GraphItem[];

      // 只有在没有选中图谱且官方图谱也没有数据时，才选择我的图谱
      if (!selectedGraphId.value && officialGraphList.value.length === 0 && myGraphList.value.length > 0) {
        selectGraph(myGraphList.value[0]);
      }
    } else {
      console.log('我的图谱列表为空或获取失败');
      myGraphList.value = [];
    }
  } catch (error: any) {
    console.error('Error fetching my graph list:', error);
    myGraphList.value = [];
  } finally {
    myGraphListLoading.value = false;
  }
}

/**
 * 获取所有图谱列表（官方图谱和我的图谱）
 */
async function fetchAllGraphList() {
  // 先加载官方图谱，再加载我的图谱
  await fetchOfficialGraphList();
  await fetchMyGraphList();
  
  // 设置初始标签页：如果当前用户是admin且官方图谱为空，则显示"我的图谱"
  if (currentUserId.value === 1 && officialGraphList.value.length === 0) {
    activeTab.value = 'my';
    console.log('fetchAllGraphList: admin用户，切换到"我的图谱"标签页');
  }
}

/**
 * 获取图谱详情（节点和关系）
 */
async function fetchGraphDetails(graphId: number) {
  console.log('获取图谱详情:', graphId);
  graphDetailsLoading.value = true;
  try {
    const res = await getGraphDetails(graphId);
    if (res.data.code === 200 && res.data.data) {
      const apiData: any = res.data.data;
      console.log('图谱详情数据:', apiData);
      currentGraphData.value = {
        graph_id: apiData.graph_id,
        user_id: apiData.user_id,
        name: apiData.name,
        description: apiData.description === undefined ? null : apiData.description,
        nodes: apiData.nodes || [], // 确保节点数组存在
        relationships: apiData.relationships || [], // 确保关系数组存在
      } as FullGraphDetails;
      console.log('更新后的图谱数据:', currentGraphData.value);
    } else {
      message.error(res.data.message || '获取图谱详情失败！');
      currentGraphData.value = null;
    }
  } catch (error: any) {
    console.error('Error fetching graph details:', error);
    message.error(error.response?.data?.message || '网络错误，无法加载图谱详情！');
    currentGraphData.value = null;
  } finally {
    graphDetailsLoading.value = false;
  }
}

/**
 * 选中并显示某个图谱
 */
const selectGraph = (graph: GraphItem) => {
  console.log('选择图谱:', graph);
  if (selectedGraphId.value !== graph.graph_id) {
    // 先清空当前数据，避免显示旧图谱的内容
    currentGraphData.value = null;
    selectedGraphId.value = graph.graph_id;
    selectedGraph.value = graph;
    fetchGraphDetails(graph.graph_id);
  }
};

// --- 创建图谱相关 ---
const showCreateGraphModal = () => {
  isCreateGraphModalVisible.value = true;
  createGraphFormRef.value?.resetFields();
  createGraphFormState.name = '';
  createGraphFormState.description = '';
};

const handleCreateGraphOk = async () => {
  try {
    await createGraphFormRef.value?.validate();
    createGraphLoading.value = true;
    if (!currentUserId.value) {
      message.error('用户ID缺失，无法创建图谱。');
      return;
    }
    const params: CreateGraphParams = {
      user_id: currentUserId.value,
      name: createGraphFormState.name,
      description: createGraphFormState.description,
    };
    const res = await createGraph(params);
    if (res.data.code === 200) {
      message.success('图谱创建成功！');
      isCreateGraphModalVisible.value = false;
      await fetchMyGraphList(); // 只刷新我的图谱列表
      if (res.data.data?.graph_id) {
        const newGraph: GraphItem = {
          graph_id: res.data.data.graph_id,
          name: res.data.data.name,
          description: res.data.data.description === undefined ? null : res.data.data.description,
          user_id: res.data.data.user_id,
        };
        // Ensure newGraph is found in the updated list to select it correctly
        const foundGraph = myGraphList.value.find(g => g.graph_id === newGraph.graph_id);
        if (foundGraph) {
            selectGraph(foundGraph);
        }
      }
    } else {
      message.error(res.data.message || '图谱创建失败！');
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请填写完整的图谱信息。');
    } else {
      console.error('Error creating graph:', error);
      message.error(error.response?.data?.message || '网络错误，创建失败！');
    }
  } finally {
    createGraphLoading.value = false;
  }
};

const handleCreateGraphCancel = () => {
  isCreateGraphModalVisible.value = false;
  createGraphFormRef.value?.resetFields();
};

// --- 修改图谱相关 ---
const showEditGraphModal = (graph: GraphItem) => {
  isEditGraphModalVisible.value = true;
  editGraphFormState.graph_id = graph.graph_id;
  editGraphFormState.name = graph.name;
  editGraphFormState.description = graph.description ?? '';
};

const handleEditGraphOk = async () => {
  try {
    await editGraphFormRef.value?.validate();
    editGraphLoading.value = true;
    if (!editGraphFormState.graph_id) {
      message.error('图谱ID缺失，无法修改。');
      return;
    }
    const params: UpdateGraphParams = {
      graph_id: editGraphFormState.graph_id,
      name: editGraphFormState.name,
      description: editGraphFormState.description,
    };
    const res = await updateGraph(params);
    if (res.data.code === 200) {
      message.success('图谱修改成功！');
      isEditGraphModalVisible.value = false;
      await fetchMyGraphList(); // 只刷新我的图谱列表
      if (selectedGraph.value && selectedGraph.value.graph_id === editGraphFormState.graph_id) {
        selectedGraph.value.name = editGraphFormState.name;
        selectedGraph.value.description = editGraphFormState.description === '' ? null : editGraphFormState.description;
        // Also refresh graph details if it's the currently viewed graph
        fetchGraphDetails(selectedGraph.value.graph_id);
      }
    } else {
      message.error(res.data.message || '图谱修改失败！');
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请填写完整的图谱信息。');
    } else {
      console.error('Error updating graph:', error);
      message.error(error.response?.data?.message || '网络错误，修改失败！');
    }
  } finally {
    editGraphLoading.value = false;
  }
};

const handleEditGraphCancel = () => {
  isEditGraphModalVisible.value = false;
  editGraphFormRef.value?.resetFields();
};

/**
 * 确认删除图谱
 */
const confirmDeleteGraph = (graphId: number) => {
  Modal.confirm({
    title: '确定删除此知识图谱?',
    content: '删除后，图谱将无法恢复，请谨慎操作！',
    okText: '确定删除',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      try {
        const res = await deleteGraph(graphId);
        if (res.data.code === 200) {
          message.success('图谱删除成功！');
          await fetchMyGraphList(); // 重新获取我的图谱列表，会自动处理选中项
        } else {
          message.error(res.data.message || '图谱删除失败！');
        }
      } catch (error: any) {
        console.error('Error deleting graph:', error);
        message.error(error.response?.data?.message || '网络错误，删除失败！');
      }
    },
  });
};

// --- 创建节点相关 ---
const showCreateNodeModal = () => {
  if (!selectedGraphId.value) {
    message.warn('请先选择一个图谱！');
    return;
  }
  if (isOfficialGraph.value) {
    message.warn('官方图谱不支持创建节点！');
    return;
  }
  isCreateNodeModalVisible.value = true;
  createNodeFormRef.value?.resetFields();
  createNodeFormState.name = '';
  createNodeFormState.description = '';
};

const handleCreateNodeOk = async () => {
  try {
    await createNodeFormRef.value?.validate();
    createNodeLoading.value = true;
    if (!selectedGraphId.value) {
      message.error('未选中图谱，无法创建节点。');
      return;
    }
    const params: CreateNodeParams = {
      graph_id: selectedGraphId.value,
      name: createNodeFormState.name,
      description: createNodeFormState.description,
    };
    const res = await createNode(params);
    if (res.data.code === 200) {
      message.success('节点创建成功！');
      isCreateNodeModalVisible.value = false;
      if (selectedGraphId.value) {
        await fetchGraphDetails(selectedGraphId.value); // 刷新当前图谱详情
      }
    } else {
      message.error(res.data.message || '节点创建失败！');
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请填写完整的节点信息。');
    } else {
      console.error('Error creating node:', error);
      message.error(error.response?.data?.message || '网络错误，创建失败！');
    }
  } finally {
    createNodeLoading.value = false;
  }
};

const handleCreateNodeCancel = () => {
  isCreateNodeModalVisible.value = false;
  createNodeFormRef.value?.resetFields();
};

// --- 管理节点相关 ---
const showManageNodesModal = () => {
  if (!selectedGraphId.value) {
    message.warn('请先选择一个图谱！');
    return;
  }
  if (isOfficialGraph.value) {
    message.warn('官方图谱不支持管理节点！');
    return;
  }
  isManageNodesModalVisible.value = true;
};

const handleManageNodesCancel = () => {
  isManageNodesModalVisible.value = false;
};

const showEditNodeModal = (node: GraphNode) => {
  isEditNodeModalVisible.value = true;
  editNodeFormState.node_id = node.node_id;
  editNodeFormState.name = node.name;
  editNodeFormState.description = node.description ?? '';
};

const handleEditNodeOk = async () => {
  try {
    await editNodeFormRef.value?.validate();
    editNodeLoading.value = true;
    if (!editNodeFormState.node_id) {
      message.error('节点ID缺失，无法修改。');
      return;
    }
    const params: UpdateNodeParams = {
      node_id: editNodeFormState.node_id,
      name: editNodeFormState.name,
      description: editNodeFormState.description,
    };
    const res = await updateNode(params);
    if (res.data.code === 200) {
      message.success('节点修改成功！');
      isEditNodeModalVisible.value = false;
      if (selectedGraphId.value) {
        await fetchGraphDetails(selectedGraphId.value); // 刷新当前图谱详情
      }
    } else {
      message.error(res.data.message || '节点修改失败！');
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请填写完整的节点信息。');
    } else {
      console.error('Error updating node:', error);
      message.error(error.response?.data?.message || '网络错误，修改失败！');
    }
  } finally {
    editNodeLoading.value = false;
  }
};

const handleEditNodeCancel = () => {
  isEditNodeModalVisible.value = false;
  editNodeFormRef.value?.resetFields();
};

const confirmDeleteNode = (nodeId: number) => {
  Modal.confirm({
    title: '确定删除此节点?',
    content: '删除节点将同时删除所有关联的关系，请谨慎操作！',
    okText: '确定删除',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      try {
        const res = await deleteNode(nodeId);
        if (res.data.code === 200) {
          message.success('节点删除成功！');
          if (selectedGraphId.value) {
            await fetchGraphDetails(selectedGraphId.value); // 刷新当前图谱详情
          }
        } else {
          message.error(res.data.message || '节点删除失败！');
        }
      } catch (error: any) {
        console.error('Error deleting node:', error);
        message.error(error.response?.data?.message || '网络错误，删除失败！');
      }
    },
  });
};

// --- 管理关系相关 ---
const showManageRelationshipsModal = () => {
  if (!selectedGraphId.value) {
    message.warn('请先选择一个图谱！');
    return;
  }
  if (isOfficialGraph.value) {
    message.warn('官方图谱不支持管理关系！');
    return;
  }
  isManageRelationshipsModalVisible.value = true;
};

const handleManageRelationshipsCancel = () => {
  isManageRelationshipsModalVisible.value = false;
};

// 根据节点ID获取节点名称
const getNodeNameById = (nodeId: number): string => {
  return currentGraphData.value?.nodes?.find(node => node.node_id === nodeId)?.name || '未知节点';
};

const filterNodeOption = (input: string, option: any) => {
  return option.children[0].toLowerCase().indexOf(input.toLowerCase()) >= 0;
};

const showCreateRelationshipModal = () => {
  if (!selectedGraphId.value) {
    message.warn('请先选择一个图谱！');
    return;
  }
  if (!currentGraphData.value || currentGraphData.value.nodes.length < 2) {
    message.warn('创建关系至少需要两个节点，请先创建更多节点！');
    return;
  }
  isCreateRelationshipModalVisible.value = true;
  createRelationshipFormRef.value?.resetFields();
  createRelationshipFormState.parent_id = undefined;
  createRelationshipFormState.child_id = undefined;
};

const handleCreateRelationshipOk = async () => {
  try {
    await createRelationshipFormRef.value?.validate();
    createRelationshipLoading.value = true;
    if (!selectedGraphId.value || createRelationshipFormState.parent_id === undefined || createRelationshipFormState.child_id === undefined) {
      message.error('图谱ID或节点ID缺失，无法创建关系。');
      return;
    }
    const params: CreateRelationshipParams = {
      graph_id: selectedGraphId.value,
      parent_id: createRelationshipFormState.parent_id,
      child_id: createRelationshipFormState.child_id,
    };
    const res = await createRelationship(params);
    if (res.data.code === 200) {
      message.success('关系创建成功！');
      isCreateRelationshipModalVisible.value = false;
      if (selectedGraphId.value) {
        await fetchGraphDetails(selectedGraphId.value); // 刷新当前图谱详情
      }
    } else {
      message.error(res.data.message || '关系创建失败！');
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请填写完整的关系信息。');
    } else {
      console.error('Error creating relationship:', error);
      message.error(error.response?.data?.message || '网络错误，创建失败！');
    }
  } finally {
    createRelationshipLoading.value = false;
  }
};

const handleCreateRelationshipCancel = () => {
  isCreateRelationshipModalVisible.value = false;
  createRelationshipFormRef.value?.resetFields();
};

const confirmDeleteRelationship = (relId: number) => {
  Modal.confirm({
    title: '确定删除此关系?',
    content: '删除后，关系将无法恢复。',
    okText: '确定删除',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      try {
        const res = await deleteRelationship(relId);
        if (res.data.code === 200) {
          message.success('关系删除成功！');
          if (selectedGraphId.value) {
            await fetchGraphDetails(selectedGraphId.value); // 刷新当前图谱详情
          }
        } else {
          message.error(res.data.message || '关系删除失败！');
        }
      } catch (error: any) {
        console.error('Error deleting relationship:', error);
        message.error(error.response?.data?.message || '网络错误，删除失败！');
      }
    },
  });
};

// --- 生命周期钩子 ---
// 导入教材相关函数
const showImportTextbookModal = () => {
  isImportTextbookModalVisible.value = true;
  resetImportProcess();
};

const handleImportTextbookCancel = () => {
  isImportTextbookModalVisible.value = false;
  resetImportProcess();
};

const resetImportProcess = () => {
  importStep.value = 0;
  fileList.value = [];
  extractedText.value = '';
  generationProgress.value = 0;
  generationLogs.value = [];
  generatedNodes.value = [];
  generatedRelationships.value = [];
};

const beforeUpload = (file: any) => {
  const isDoc = file.type === 'application/msword' || 
                file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                file.type === 'text/plain';
  if (!isDoc) {
    message.error('只能上传 Word 文档或文本文件!');
    return false;
  }
  const isLt10M = file.size / 1024 / 1024 < 10;
  if (!isLt10M) {
    message.error('文件大小不能超过 10MB!');
    return false;
  }
  return false; // 阻止自动上传
};

const handleRemove = () => {
  fileList.value = [];
};

const extractTextFromFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      resolve(content);
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    
    if (file.type === 'text/plain') {
      reader.readAsText(file, 'utf-8');
    } else {
      // 对于Word文档，这里需要特殊处理
      // 由于浏览器无法直接读取Word文档，我们需要提示用户转换为文本文件
      reject(new Error('请将Word文档转换为文本文件(.txt)后重新上传'));
    }
  });
};

const generateKnowledgeGraph = async (text: string) => {
  const logs: string[] = [];
  let progress = 0;
  
  const updateProgress = (step: number, message: string) => {
    progress = step;
    generationProgress.value = progress;
    logs.push(`[${new Date().toLocaleTimeString()}] ${message}`);
    generationLogs.value = [...logs];
    console.log(`📊 进度更新: ${step}% - ${message}`);
    
    // 自动滚动到最新日志
    setTimeout(() => {
      if (logContainer.value) {
        logContainer.value.scrollTop = logContainer.value.scrollHeight;
      }
    }, 100);
  };

  try {
    console.log('🚀 开始知识图谱生成流程...');
    console.log('📄 输入文本长度:', text.length, '字符');
    updateProgress(5, '初始化知识图谱生成流程...');
    
    // 添加延迟以确保UI更新
    await new Promise(resolve => setTimeout(resolve, 500));
    
    updateProgress(10, '开始分析文本结构...');
    console.log('📋 步骤1: 提取目录结构');
    
    // 1. 提取目录结构
    updateProgress(15, '正在调用DeepSeek API提取目录...');
    const directories = await extractDirectories(text);
    updateProgress(25, `目录提取完成，发现 ${directories.length} 个章节`);
    console.log('✅ 目录提取完成，共', directories.length, '个章节');
    
    // 添加延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 2. 提取层次关系
    updateProgress(30, '分析章节层次关系...');
    console.log('🔗 步骤2: 分析层次关系');
    const hierarchyRelationships = extractHierarchyRelationships(directories);
    updateProgress(35, `层次关系分析完成，发现 ${hierarchyRelationships.length} 个关系`);
    console.log('✅ 层次关系分析完成，共', hierarchyRelationships.length, '个关系');
    
    // 添加延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 3. 为每个章节提取实体和关系
    updateProgress(40, '开始逐章节处理...');
    console.log('🧠 步骤3: 逐章节处理');
    const allNodes: any[] = [];
    const allRelationships: any[] = [];
    
    for (let i = 0; i < directories.length; i++) {
      const directory = directories[i];
      const chapterProgress = 40 + (i / directories.length) * 45; // 40-85%
      
      console.log(`\n📖 处理章节 ${i + 1}/${directories.length}: "${directory}"`);
      updateProgress(chapterProgress, `正在处理章节 ${i + 1}/${directories.length}: ${directory}`);
      
      // 添加延迟
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 提取该章节的文本内容
      const chapterText = extractChapterText(text, directory);
      console.log('📄 章节文本长度:', chapterText.length, '字符');
      updateProgress(chapterProgress + 2, `提取章节文本内容 (${chapterText.length} 字符)`);
      
      // 提取实体
      console.log('🔍 提取实体...');
      updateProgress(chapterProgress + 5, '正在提取知识点实体...');
      const entities = await extractEntitiesForChapter(chapterText, directory);
      console.log('✅ 实体提取完成，共', entities.length, '个实体');
      updateProgress(chapterProgress + 10, `实体提取完成，发现 ${entities.length} 个实体`);
      
      // 添加延迟
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 提取关系
      console.log('🔗 提取关系...');
      updateProgress(chapterProgress + 12, '正在提取实体关系...');
      const relationships = await extractRelationshipsForChapter(chapterText, directory, entities);
      console.log('✅ 关系提取完成，共', relationships.length, '个关系');
      updateProgress(chapterProgress + 15, `关系提取完成，发现 ${relationships.length} 个关系`);
      
      // 添加延迟
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 生成节点描述
      console.log('📝 生成节点描述...');
      updateProgress(chapterProgress + 17, '正在生成节点描述...');
      const nodeDescription = await generateNodeDescription(chapterText, directory);
      console.log('✅ 描述生成完成，长度:', nodeDescription.length, '字符');
      updateProgress(chapterProgress + 20, `描述生成完成 (${nodeDescription.length} 字符)`);
      
      // 添加延迟
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 生成标签
      console.log('🏷️ 生成标签...');
      updateProgress(chapterProgress + 22, '正在生成节点标签...');
      const tags = await generateTagsForNode(directory, nodeDescription);
      console.log('✅ 标签生成完成，共', tags.length, '个标签');
      updateProgress(chapterProgress + 25, `标签生成完成，共 ${tags.length} 个标签`);
      
      const nodeData = {
        name: directory,
        description: nodeDescription,
        tags: tags
      };
      
      allNodes.push(nodeData);
      allRelationships.push(...relationships);
      
      console.log('✅ 章节处理完成:', nodeData);
      updateProgress(chapterProgress + 27, `章节 "${directory}" 处理完成`);
      
      // 添加延迟
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    updateProgress(90, '整理图谱数据...');
    console.log('\n📊 整理最终数据...');
    
    // 添加延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 整理数据为JSON格式
    const graphData = {
      metadata: {
        generatedAt: new Date().toISOString(),
        totalNodes: allNodes.length,
        totalRelationships: allRelationships.length,
        totalTags: allNodes.reduce((sum, node) => sum + (node.tags?.length || 0), 0),
        sourceTextLength: text.length
      },
      nodes: allNodes.map((node, index) => ({
        node_id: index + 1,
        name: node.name,
        description: node.description,
        tags: node.tags.map((tag: any, tagIndex: number) => ({
          tag_id: tagIndex + 1,
          name: tag
        }))
      })),
      relationships: allRelationships.map((rel, index) => {
        const [source, relation, target] = rel.split('-');
        return {
          rel_id: index + 1,
          source_name: source,
          relation: relation,
          target_name: target
        };
      })
    };
    
    generatedNodes.value = allNodes;
    generatedRelationships.value = allRelationships;
    
    // 保存JSON数据到本地存储
    localStorage.setItem('generatedGraphData', JSON.stringify(graphData, null, 2));
    console.log('💾 图谱数据已保存到本地存储');
    
    updateProgress(95, '数据整理完成...');
    
    console.log('🎉 知识图谱生成完成！');
    console.log('📈 最终统计:');
    console.log('  - 节点数量:', allNodes.length);
    console.log('  - 关系数量:', allRelationships.length);
    console.log('  - 总实体数:', allNodes.reduce((sum, node) => sum + (node.tags?.length || 0), 0));
    console.log('📄 JSON数据:', JSON.stringify(graphData, null, 2));
    
    updateProgress(100, '知识图谱生成完成！');
    
    // 添加最终延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
  } catch (error: any) {
    console.error('❌ 生成知识图谱失败:', error);
    logs.push(`[${new Date().toLocaleTimeString()}] 错误: ${error.message}`);
    generationLogs.value = [...logs];
    updateProgress(0, `生成失败: ${error.message}`);
  }
};

// AI辅助函数
const extractDirectories = async (text: string): Promise<string[]> => {
  const prompt = `根据以下文本抽取目录结构，输出格式：(第1章 标题1, 1.1 子标题1, 1.2 子标题2, 第2章 标题2, ...)
注意：1.一定要抽全。2.按照输出格式输出，不要输出额外的说明!!

文本：${text.substring(0, 2000)}`;

  console.log('🔍 开始提取目录结构...');
  console.log('📝 提示词:', prompt);

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000
    })
  });

  const data = await response.json();
  const result = data.choices[0].message.content.trim();
  
  console.log('🤖 DeepSeek原始输出:', result);
  
  const directories = result.replace(/[()]/g, '').split(',').map((item: string) => item.trim()).filter((item: string) => item);
  console.log('📋 解析后的目录:', directories);
  
  return directories;
};

const extractHierarchyRelationships = (directories: string[]): string[] => {
  const relationships: string[] = [];
  
  for (let i = 0; i < directories.length; i++) {
    for (let j = i + 1; j < directories.length; j++) {
      const parent = directories[i];
      const child = directories[j];
      
      // 简单的层次关系判断
      if (child.startsWith(parent.split(' ')[0]) && parent !== child) {
        relationships.push(`${parent}-包含-${child}`);
      }
    }
  }
  
  return relationships;
};

const extractChapterText = (text: string, chapter: string): string => {
  const startIndex = text.indexOf(chapter);
  if (startIndex === -1) return '';
  
  const nextChapterIndex = text.indexOf('\n第', startIndex + 1);
  const endIndex = nextChapterIndex === -1 ? text.length : nextChapterIndex;
  
  return text.substring(startIndex, endIndex);
};

const extractEntitiesForChapter = async (text: string, chapter: string): Promise<string[]> => {
  const prompt = `根据以下文本抽取知识点实体，输出格式：(实体1, 实体2, 实体3, ...)
注意：1.抽取概念、理论、方法等知识点。2.按照输出格式输出，不要输出额外的说明!!

章节：${chapter}
文本：${text.substring(0, 1000)}`;

  console.log(`🔍 开始提取章节"${chapter}"的实体...`);
  console.log('📝 提示词:', prompt);

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    })
  });

  const data = await response.json();
  const result = data.choices[0].message.content.trim();
  
  console.log('🤖 DeepSeek原始输出:', result);
  
  const entities = result.replace(/[()]/g, '').split(',').map((item: string) => item.trim()).filter((item: string) => item);
  console.log('📋 解析后的实体:', entities);
  
  return entities;
};

const extractRelationshipsForChapter = async (text: string, chapter: string, entities: string[]): Promise<string[]> => {
  const prompt = `根据以下文本和知识点实体，抽取关系，输出格式：(实体1-关系-实体2, 实体3-关系-实体4, ...)
关系类型：包含、前驱、后继、并列
注意：1.只使用提供的实体。2.按照输出格式输出，不要输出额外的说明!!

章节：${chapter}
实体：${entities.join(', ')}
文本：${text.substring(0, 1000)}`;

  console.log(`🔍 开始提取章节"${chapter}"的关系...`);
  console.log('📝 提示词:', prompt);

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    })
  });

  const data = await response.json();
  const result = data.choices[0].message.content.trim();
  
  console.log('🤖 DeepSeek原始输出:', result);
  
  const relationships = result.replace(/[()]/g, '').split(',').map((item: string) => item.trim()).filter((item: string) => item);
  console.log('📋 解析后的关系:', relationships);
  
  return relationships;
};

const generateNodeDescription = async (text: string, nodeName: string): Promise<string> => {
  const prompt = `根据以下文本为节点"${nodeName}"生成200字的详细描述，要求：
1. 总结该节点的核心内容
2. 包含关键概念和要点
3. 语言简洁明了，适合学习者理解

文本：${text.substring(0, 1500)}`;

  console.log(`🔍 开始为节点"${nodeName}"生成描述...`);
  console.log('📝 提示词:', prompt);

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 300
    })
  });

  const data = await response.json();
  const result = data.choices[0].message.content.trim();
  
  console.log('🤖 DeepSeek原始输出:', result);
  console.log('📋 生成的描述长度:', result.length, '字符');
  
  return result;
};

const generateTagsForNode = async (nodeName: string, description: string): Promise<string[]> => {
  const prompt = `根据节点名称和描述，生成3-5个相关标签，输出格式：标签1, 标签2, 标签3
注意：1.标签要简洁明了。2.按照输出格式输出，不要输出额外的说明!!

节点名称：${nodeName}
描述：${description.substring(0, 200)}`;

  console.log(`🔍 开始为节点"${nodeName}"生成标签...`);
  console.log('📝 提示词:', prompt);

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-7ed1dd03305d4045ab66559dead9c8a4'
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 200
    })
  });

  const data = await response.json();
  const result = data.choices[0].message.content.trim();
  
  console.log('🤖 DeepSeek原始输出:', result);
  
  const tags = result.split(',').map((item: string) => item.trim()).filter((item: string) => item);
  console.log('📋 解析后的标签:', tags);
  
  return tags;
};

const handleImportTextbookOk = async () => {
  if (importStep.value === 0) {
    // 步骤1: 上传文件
    if (fileList.value.length === 0) {
      message.error('请先选择要上传的文件');
      return;
    }
    
    importStep.value = 1;
    textExtractionLoading.value = true;
    
    try {
      const file = (fileList.value[0] as any).originFileObj;
      extractedText.value = await extractTextFromFile(file);
      textExtractionLoading.value = false;
      importStep.value = 2;
    } catch (error: any) {
      message.error('文件读取失败: ' + error.message);
      textExtractionLoading.value = false;
      return;
    }
  } else if (importStep.value === 2) {
    // 步骤3: 生成图谱
    graphGenerationLoading.value = true;
    
    try {
      await generateKnowledgeGraph(extractedText.value);
      graphGenerationLoading.value = false;
      importStep.value = 3;
    } catch (error: any) {
      message.error('生成知识图谱失败: ' + error.message);
      graphGenerationLoading.value = false;
      return;
    }
  }
};

const viewGeneratedGraph = () => {
  // 这里可以实现查看生成图谱的逻辑
  message.success('正在加载生成的知识图谱...');
  isImportTextbookModalVisible.value = false;
};

const testQuickGeneration = async () => {
  console.log('🧪 开始快速测试...');
  graphGenerationLoading.value = true;
  generationProgress.value = 0;
  generationLogs.value = [];
  
  const testText = `
第1章 Python基础
1.1 变量和数据类型
Python中的变量不需要声明类型。

1.2 控制结构
if语句用于条件判断。

第2章 函数
2.1 函数定义
使用def关键字定义函数。
  `;
  
  try {
    await generateKnowledgeGraph(testText);
  } catch (error: any) {
    console.error('测试失败:', error);
    message.error('测试失败: ' + error.message);
  } finally {
    graphGenerationLoading.value = false;
  }
};

const clearLogs = () => {
  generationLogs.value = [];
  console.log('📝 日志已清空');
};

onMounted(() => {
  fetchAllGraphList();
});
</script>

<style scoped>
.graph-page-layout {
  display: flex;
  height: 100vh;
  background-color: #f0f2f5;
}

.graph-sidebar {
  width: 280px;
  background-color: #fff;
  border-right: 1px solid #e8e8e8;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.sidebar-header h3 {
  margin: 0;
  color: #333;
}

.graph-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.graph-tabs .ant-tabs-content-holder {
  flex: 1;
  overflow: hidden;
}

.graph-tabs .ant-tabs-tabpane {
  height: 100%;
  overflow: hidden;
}

.graph-list {
  flex: 1;
  overflow-y: auto;
}

.ant-list-item {
  cursor: pointer;
  border-left: 3px solid transparent;
  transition: all 0.2s ease-in-out;
}

.ant-list-item:hover {
  background-color: #f6f6f6;
}

.list-item-active {
  background-color: #e6f7ff;
  border-left-color: #1890ff;
}

.graph-main-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.graph-display-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* Important for GraphVisualization to fill height */
}

.card-title-with-icon {
  display: flex;
  align-items: center;
  width: 100%;
}

.title-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0; /* 允许内容收缩 */
}

.graph-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
}

.graph-description {
  font-size: 13px;
  color: #666;
  line-height: 1.3;
  cursor: pointer;
  transition: color 0.2s ease;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.graph-description:hover {
  color: #1890ff;
}

.list-description {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  cursor: pointer;
  transition: color 0.2s ease;
}

.list-description:hover {
  color: #1890ff;
}

.official-graph-tip {
  display: flex;
  align-items: center;
}

.knowledge-graph-visualization {
  flex: 1;
  /* min-height: 400px;  确保有最小高度，但更推荐由父容器flex控制 */
  /* Remove min-height here, let flex handle it */
  height: 100%; /* Make sure it takes full height of parent flex item */
}

.no-graph-selected {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Ant Design Modal 中的 Table 样式优化 */
.nodes-table,
.relationships-table {
  margin-top: 16px;
}

/* 导入教材相关样式 */
.import-textbook-container {
  padding: 20px 0;
}

.import-steps {
  margin-bottom: 30px;
}

.import-content {
  min-height: 400px;
}

.upload-section {
  text-align: center;
}

.upload-dragger {
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  background: #fafafa;
  transition: all 0.3s ease;
}

.upload-dragger:hover {
  border-color: #1890ff;
  background: #f0f8ff;
}

.text-extraction-section {
  padding: 20px;
}

.extracted-text-preview {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e9ecef;
}

.text-preview {
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  padding: 15px;
  max-height: 200px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  margin: 10px 0;
}

.text-stats {
  margin-top: 15px;
}

.graph-generation-section {
  padding: 20px;
}

.generation-progress {
  text-align: center;
}

.generation-log {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
  margin-top: 20px;
  max-height: 300px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
}

.log-item {
  padding: 3px 0;
  border-bottom: 1px solid #e9ecef;
  color: #333;
  word-wrap: break-word;
}

.log-item:last-child {
  border-bottom: none;
}

.log-item:hover {
  background-color: #f0f0f0;
}

.debug-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.completion-section {
  text-align: center;
  padding: 40px 20px;
}
</style>