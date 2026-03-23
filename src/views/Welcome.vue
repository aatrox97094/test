<template>
  <div class="welcome-container">
    <!-- 动态背景 -->
    <div class="background-animation">
      <div class="floating-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
        <div class="shape shape-4"></div>
        <div class="shape shape-5"></div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="welcome-content">
      <!-- 英雄区域 -->
      <div class="hero-section">
        <div class="hero-content">
          <h1 class="welcome-title">
            <span class="gradient-text">AI驱动的智能学习平台</span>
            <br>
            <span class="gradient-text-secondary">让学习更高效，让成长更智能</span>
          </h1>
          <p class="welcome-subtitle">
            基于知识图谱的个性化学习路径 + AI辅助解题 + RAG智能推荐，为您打造专属的学习体验
          </p>
          
          <!-- 自研算法特色 -->
          <div class="algorithm-highlight">
            <div class="algorithm-content">
              <div class="algorithm-icon">
                <PartitionOutlined />
              </div>
              <div class="algorithm-text">
                <h3>自研知识图谱生成算法</h3>
                <p>传入您的教材，定制更符合个人需求的知识图谱</p>
              </div>
            </div>
          </div>

          <!-- 行动按钮 -->
          <div class="action-buttons" v-if="!isLoggedIn">
            <a-button
              type="primary"
              size="large"
              @click="goLogin"
              class="action-button primary-action-button"
            >
              开始AI学习
            </a-button>
            <a-button
              type="default"
              size="large"
              @click="goRegister"
              class="action-button secondary-action-button"
            >
              免费体验
            </a-button>
          </div>
        </div>
      </div>

      <!-- 功能特色区域 -->
      <div class="features-section">
        <div class="section-header">
          <h2 class="section-title">AI智能学习核心</h2>
          <p class="section-subtitle">三大AI技术驱动，让学习更智能、更高效</p>
        </div>
        
        <a-row :gutter="[32, 32]">
          <a-col :xs="24" :sm="12" :lg="8" class="feature-col">
            <div class="feature-card" @click="goToProblems">
              <div class="feature-card-inner">
                <div class="feature-icon ai-icon">
                  <CodeOutlined />
                </div>
                <div class="feature-content">
                  <h3>AI辅助解题</h3>
                  <p>智能分析题目难度，提供个性化解题思路和步骤指导，让每道题都成为学习机会</p>
                  <div class="feature-link">
                    体验AI解题 <RightOutlined />
                  </div>
                </div>
              </div>
            </div>
          </a-col>
          
          <a-col :xs="24" :sm="12" :lg="8" class="feature-col">
            <div class="feature-card" @click="goToGraph">
              <div class="feature-card-inner">
                <div class="feature-icon knowledge-icon">
                  <PartitionOutlined />
                </div>
                <div class="feature-content">
                  <h3>知识图谱学习路径</h3>
                  <p>基于知识图谱构建个性化学习路径，智能推荐下一步学习内容，确保学习连贯性</p>
                  <div class="feature-link">
                    查看学习路径 <RightOutlined />
                  </div>
                </div>
              </div>
            </div>
          </a-col>
          
          <a-col :xs="24" :sm="12" :lg="8" class="feature-col">
            <div class="feature-card" @click="goToArticles">
              <div class="feature-card-inner">
                <div class="feature-icon rag-icon">
                  <EditOutlined />
                </div>
                <div class="feature-content">
                  <h3>RAG智能推荐</h3>
                  <p>基于检索增强生成技术，智能推荐相关文章和资源，让学习内容更精准匹配</p>
                  <div class="feature-link">
                    探索智能推荐 <RightOutlined />
                  </div>
                </div>
              </div>
            </div>
          </a-col>
        </a-row>
      </div>

      <!-- 特色亮点区域 -->
      <div class="highlights-section">
        <div class="section-header">
          <h2 class="section-title">AI学习优势</h2>
          <p class="section-subtitle">前沿AI技术，让学习更智能、更个性化</p>
        </div>
        
        <a-row :gutter="[24, 24]">
          <a-col :xs="24" :sm="8" class="highlight-col">
            <div class="highlight-item">
              <div class="highlight-icon">
                <div class="icon-bg ai-bg">
                  <CodeOutlined />
                </div>
              </div>
              <h4>智能解题助手</h4>
              <p>AI实时分析您的解题过程，提供个性化提示和错误分析，让学习更有针对性</p>
            </div>
          </a-col>
          
          <a-col :xs="24" :sm="8" class="highlight-col">
            <div class="highlight-item">
              <div class="highlight-icon">
                <div class="icon-bg knowledge-bg">
                  <PartitionOutlined />
                </div>
              </div>
              <h4>知识图谱导航</h4>
              <p>可视化知识结构，智能规划学习路径，确保知识点的系统性和连贯性</p>
            </div>
          </a-col>
          
          <a-col :xs="24" :sm="8" class="highlight-col">
            <div class="highlight-item">
              <div class="highlight-icon">
                <div class="icon-bg rag-bg">
                  <EditOutlined />
                </div>
              </div>
              <h4>RAG精准推荐</h4>
              <p>基于您当前学习状态，智能推荐最相关的学习资源和练习题目</p>
            </div>
          </a-col>
        </a-row>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  EditOutlined,
  CodeOutlined,
  PartitionOutlined,
  RightOutlined
} from '@ant-design/icons-vue'
import { useAuthStore } from '@/store/auth'; // Import your auth store

const router = useRouter()
const authStore = useAuthStore(); // Initialize the store

// Destructure isLoggedIn from the store to use directly in the template
const { isLoggedIn } = authStore;

const goLogin = () => {
  router.push('/login')
}

const goRegister = () => {
  router.push('/register')
}

const goToArticles = () => {
  router.push('/articles')
}

const goToProblems = () => {
  router.push('/problems')
}

const goToGraph = () => {
  router.push('/graph')
}
</script>

<style scoped>
/* 整体容器 */
.welcome-container {
  min-height: 100vh;
  position: relative;
  background: #ffffff;
  overflow: hidden;
}

/* 动态背景 */
.background-animation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.floating-shapes {
  position: relative;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(45deg, #667eea, #764ba2);
  opacity: 0.1;
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 80px;
  height: 80px;
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 120px;
  height: 120px;
  top: 60%;
  right: 15%;
  animation-delay: 2s;
}

.shape-3 {
  width: 60px;
  height: 60px;
  top: 40%;
  left: 80%;
  animation-delay: 4s;
}

.shape-4 {
  width: 100px;
  height: 100px;
  top: 80%;
  left: 20%;
  animation-delay: 1s;
}

.shape-5 {
  width: 140px;
  height: 140px;
  top: 10%;
  right: 30%;
  animation-delay: 3s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

/* 主要内容区域 */
.welcome-content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 英雄区域 */
.hero-section {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 80px 0;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

/* 主标题 */
.welcome-title {
  font-size: 4.5rem;
  font-weight: 800;
  margin-bottom: 30px;
  line-height: 1.1;
  color: #2c3e50;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.gradient-text {
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
}

.gradient-text-secondary {
  background: linear-gradient(45deg, #ff6b6b, #ff8e8e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
}

/* 副标题 */
.welcome-subtitle {
  font-size: 1.6rem;
  color: #666;
  margin-bottom: 50px;
  line-height: 1.6;
  font-weight: 400;
}

/* 自研算法特色区域 */
.algorithm-highlight {
  margin: 60px 0;
  display: flex;
  justify-content: center;
}

.algorithm-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 40px 60px;
  display: flex;
  align-items: center;
  gap: 30px;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
  max-width: 600px;
}

.algorithm-content:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 50px rgba(102, 126, 234, 0.4);
}

.algorithm-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: white;
  flex-shrink: 0;
}

.algorithm-text h3 {
  color: white;
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 10px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.algorithm-text p {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.1rem;
  line-height: 1.6;
  margin: 0;
}

/* 行动按钮 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 50px;
}

.action-button {
  min-width: 200px;
  height: 60px;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 30px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
}

.primary-action-button {
  background: linear-gradient(45deg, #ff6b6b, #ff8e8e);
  color: white;
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
}

.primary-action-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(255, 107, 107, 0.6);
}

.secondary-action-button {
  background: #f8f9fa;
  color: #667eea;
  border: 2px solid #667eea;
}

.secondary-action-button:hover {
  transform: translateY(-3px);
  background: #667eea;
  color: white;
  border-color: #667eea;
}

/* 功能区域 */
.features-section {
  padding: 120px 0;
  background: #f8f9fa;
  margin: 0 -20px;
  padding-left: 20px;
  padding-right: 20px;
}

.section-header {
  text-align: center;
  margin-bottom: 80px;
}

.section-title {
  font-size: 3rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 20px;
}

.section-subtitle {
  font-size: 1.3rem;
  color: #666;
  font-weight: 300;
}

/* 功能卡片 */
.feature-card {
  height: 100%;
  cursor: pointer;
  transition: all 0.4s ease;
}

.feature-card-inner {
  background: white;
  border-radius: 20px;
  padding: 40px 30px;
  height: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.4s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.feature-card:hover .feature-card-inner {
  transform: translateY(-10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(45deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  font-size: 2.5rem;
  color: white;
  transition: all 0.3s ease;
}

.feature-card:hover .feature-icon {
  transform: scale(1.1);
}

/* AI图标样式 */
.ai-icon {
  background: linear-gradient(45deg, #667eea, #764ba2);
}

.feature-card:hover .ai-icon {
  background: linear-gradient(45deg, #ff6b6b, #ff8e8e);
}

/* 知识图谱图标样式 */
.knowledge-icon {
  background: linear-gradient(45deg, #4facfe, #00f2fe);
}

.feature-card:hover .knowledge-icon {
  background: linear-gradient(45deg, #43e97b, #38f9d7);
}

/* RAG图标样式 */
.rag-icon {
  background: linear-gradient(45deg, #fa709a, #fee140);
}

.feature-card:hover .rag-icon {
  background: linear-gradient(45deg, #a8edea, #fed6e3);
}

.feature-content h3 {
  font-size: 1.8rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 20px;
}

.feature-content p {
  color: #666;
  line-height: 1.6;
  margin-bottom: 30px;
  font-size: 1.1rem;
}

.feature-link {
  color: #667eea;
  font-weight: 600;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.feature-card:hover .feature-link {
  color: #ff6b6b;
  transform: translateX(5px);
}

/* 特色亮点区域 */
.highlights-section {
  padding: 120px 0;
  background: #ffffff;
  margin: 0 -20px;
  padding-left: 20px;
  padding-right: 20px;
}

.highlight-item {
  text-align: center;
  padding: 40px 20px;
}

.highlight-icon {
  margin-bottom: 30px;
}

.icon-bg {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(45deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  font-size: 2.5rem;
  color: white;
  transition: all 0.3s ease;
}

.highlight-item:hover .icon-bg {
  transform: scale(1.1);
}

/* 亮点区域图标样式 */
.ai-bg {
  background: linear-gradient(45deg, #667eea, #764ba2);
}

.highlight-item:hover .ai-bg {
  background: linear-gradient(45deg, #ff6b6b, #ff8e8e);
}

.knowledge-bg {
  background: linear-gradient(45deg, #4facfe, #00f2fe);
}

.highlight-item:hover .knowledge-bg {
  background: linear-gradient(45deg, #43e97b, #38f9d7);
}

.rag-bg {
  background: linear-gradient(45deg, #fa709a, #fee140);
}

.highlight-item:hover .rag-bg {
  background: linear-gradient(45deg, #a8edea, #fed6e3);
}

.highlight-item h4 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 15px;
}

.highlight-item p {
  color: #666;
  line-height: 1.6;
  font-size: 1.1rem;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .welcome-title {
    font-size: 3.5rem;
  }
  
  .algorithm-content {
    padding: 35px 50px;
    max-width: 550px;
  }
}

@media (max-width: 992px) {
  .welcome-title {
    font-size: 3rem;
  }
  
  .welcome-subtitle {
    font-size: 1.4rem;
  }
  
  .section-title {
    font-size: 2.5rem;
  }
  
  .algorithm-content {
    padding: 30px 40px;
    max-width: 500px;
  }
  
  .algorithm-text h3 {
    font-size: 1.6rem;
  }
  
  .algorithm-text p {
    font-size: 1rem;
  }
}

@media (max-width: 768px) {
  .hero-section {
    padding: 60px 0;
  }
  
  .welcome-title {
    font-size: 2.5rem;
  }
  
  .welcome-subtitle {
    font-size: 1.2rem;
    margin-bottom: 40px;
  }
  
  .algorithm-content {
    flex-direction: column;
    text-align: center;
    padding: 30px 30px;
    max-width: 400px;
  }
  
  .algorithm-icon {
    width: 70px;
    height: 70px;
    font-size: 2rem;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }
  
  .action-button {
    width: 100%;
    max-width: 300px;
    min-width: unset;
  }
  
  .features-section,
  .highlights-section {
    padding: 80px 0;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .feature-card-inner {
    padding: 30px 20px;
  }
  
  .feature-icon {
    width: 60px;
    height: 60px;
    font-size: 2rem;
  }
}

@media (max-width: 576px) {
  .welcome-content {
    padding: 0 10px;
  }
  
  .welcome-title {
    font-size: 2rem;
  }
  
  .welcome-subtitle {
    font-size: 1rem;
  }
  
  .algorithm-content {
    padding: 25px 20px;
    max-width: 350px;
  }
  
  .algorithm-text h3 {
    font-size: 1.4rem;
  }
  
  .algorithm-text p {
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.8rem;
  }
  
  .feature-card-inner {
    padding: 25px 15px;
  }
}
</style>