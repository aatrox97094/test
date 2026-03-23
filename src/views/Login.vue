<template>
  <div class="login-container">
    <!-- 背景装饰元素 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>
    
    <!-- 主登录卡片 -->
    <div class="login-card">
      <div class="card-header">
        <div class="logo">
          <div class="logo-icon">🔐</div>
          <h1 class="card-title">用户登录</h1>
        </div>
      </div>
      
      <div class="card-body">
        <a-form :model="form" layout="vertical" class="login-form">
          <a-form-item label="用户名">
            <a-input 
              v-model:value="form.userName" 
              placeholder="请输入用户名" 
              size="large"
              class="custom-input"
            />
          </a-form-item>

          <a-form-item label="密码">
            <div class="custom-password-input">
              <input 
                v-model="form.userPassword" 
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码" 
                class="password-field"
              />
              <button 
                type="button" 
                class="password-toggle"
                @click="togglePassword"
              >
                {{ showPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
          </a-form-item>

          <a-form-item>
            <a-button 
              type="primary" 
              block 
              :loading="loading" 
              @click="handleLogin" 
              size="large"
              class="login-button"
            >
              <span v-if="!loading">登录</span>
              <span v-else>登录中...</span>
            </a-button>
          </a-form-item>
        </a-form>
        
        <div class="footer-links">
          <a @click="$router.push('/register')" class="link">注册账号</a>
        </div>
      </div>
    </div>
    
    <!-- 人脸识别组件 -->
    <FaceRecognition 
      :visible="showFaceRecognition"
      :userName="form.userName"
      @success="handleFaceRecognitionSuccess"
      @error="handleFaceRecognitionError"
      @close="handleCloseFaceRecognition"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { login } from '@/api/user' 
import { useAuthStore } from '@/store/auth' 
import { message } from 'ant-design-vue'
import FaceRecognition from '@/components/FaceRecognition.vue' 

const router = useRouter()
const route = useRoute()

const authStore = useAuthStore()

const form = reactive({
  userName: '',
  userPassword: ''
})

const loading = ref(false)
const showPassword = ref(false)
const showFaceRecognition = ref(false)

const togglePassword = () => {
  showPassword.value = !showPassword.value;
}

async function handleLogin() {
  if (!form.userName || !form.userPassword) {
    message.warning('请输入用户名和密码')
    return
  }

  loading.value = true
  try {
    const response = await login(form.userName, form.userPassword)
    const result = response.data

    if (result.success) {
      const userData = result.data
      
      // 检查是否需要人脸识别
      if (userData.needFaceRecognition) {
        authStore.setUser(userData.user)
        message.success('登录成功，请进行人脸识别验证')
        // 只有已注册人脸的用户才触发人脸识别
        showFaceRecognition.value = true
      } else {
        authStore.setUser(userData.user)
        message.success('登录成功')
        // 未注册人脸的用户直接登录成功，不触发人脸识别，直接跳转
        showFaceRecognition.value = false
        const redirectPath = (route.query.redirect as string) || '/profile'
        router.replace(redirectPath)
      }
    } else {
      message.error(result.message || '用户名或密码错误')
    }
  } catch (error) {
    console.error('登录请求失败:', error); 
    message.error('登录请求失败，请稍后再试');
  } finally {
    loading.value = false
  }
}

// 人脸识别成功处理
const handleFaceRecognitionSuccess = (result: any) => {
  message.success('人脸识别验证成功')
  showFaceRecognition.value = false
  const redirectPath = (route.query.redirect as string) || '/profile' 
  router.replace(redirectPath)
}

// 人脸识别失败处理
const handleFaceRecognitionError = (error: string) => {
  message.error(error)
  showFaceRecognition.value = false
}

// 关闭人脸识别
const handleCloseFaceRecognition = () => {
  showFaceRecognition.value = false
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0;
  margin: 0;
  position: relative;
  overflow: hidden;
}

/* 背景装饰元素 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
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

/* 主登录卡片 */
.login-card {
  max-width: 400px;
  width: 100%;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 0;
  position: relative;
  z-index: 2;
  overflow: hidden;
  animation: slideUp 0.8s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-header {
  padding: 40px 40px 20px;
  text-align: center;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-icon {
  font-size: 48px;
  margin-bottom: 16px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.card-title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.card-body {
  padding: 40px;
}

.login-form {
  margin-bottom: 24px;
}

/* 表单项标签样式 */
.ant-form-item-label > label {
  color: #fff !important;
  font-weight: 500 !important;
  font-size: 14px !important;
}

.ant-form-item {
  margin-bottom: 24px;
}

/* 输入框样式 */
.custom-input {
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  border-radius: 8px !important;
  height: 48px !important;
  color: #fff !important;
  font-size: 16px !important;
  transition: all 0.3s ease !important;
}

.custom-input:hover {
  background: rgba(255, 255, 255, 0.25) !important;
  border-color: rgba(255, 255, 255, 0.4) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.custom-input:focus {
  background: rgba(255, 255, 255, 0.3) !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.custom-input::placeholder {
  color: rgba(255, 255, 255, 0.6) !important;
}

/* 自定义密码输入框 - 完全原生实现 */
.custom-password-input {
  position: relative;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  height: 48px;
  transition: all 0.3s ease;
  overflow: hidden;
  display: flex;
  align-items: center;
}

.custom-password-input:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.custom-password-input:focus-within {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.password-field {
  flex: 1;
  height: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 16px;
  padding: 0 12px;
  font-family: inherit;
}

.password-field::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.password-toggle {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  padding: 0 12px;
  cursor: pointer;
  transition: color 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.password-toggle:hover {
  color: rgba(255, 255, 255, 0.9);
}

/* 登录按钮 */
.login-button {
  height: 48px !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
  position: relative;
  overflow: hidden;
}

.login-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.login-button:hover::before {
  left: 100%;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.login-button:active {
  transform: translateY(0);
}

/* 底部链接 */
.footer-links {
  text-align: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.footer-links .link {
  color: #fff;
  text-decoration: none;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.footer-links .link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: #fff;
  transition: width 0.3s ease;
}

.footer-links .link:hover::after {
  width: 100%;
}

.footer-links .link:hover {
  color: #fff;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.footer-links .divider {
  margin: 0 12px;
  color: rgba(255, 255, 255, 0.5);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    padding: 0;
  }
  
  .login-card {
    max-width: 100%;
  }
  
  .card-header,
  .card-body {
    padding: 24px;
  }
  
  .card-title {
    font-size: 24px;
  }
  
  .circle-1,
  .circle-2,
  .circle-3 {
    display: none;
  }
}

@media (max-width: 480px) {
  .card-header,
  .card-body {
    padding: 20px;
  }
  
  .card-title {
    font-size: 20px;
  }
  
  .custom-input,
  .login-button {
    height: 44px !important;
  }
}
</style>