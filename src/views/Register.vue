<template>
  <div class="register-container">
    <!-- 背景装饰元素 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>
    
    <!-- 主注册卡片 -->
    <div class="register-card">
      <div class="card-header">
        <div class="logo">
          <div class="logo-icon">✨</div>
          <h1 class="card-title">用户注册</h1>
        </div>
      </div>
      
      <div class="card-body">
        <a-form :model="form" layout="vertical" class="register-form">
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

          <a-form-item label="邮箱">
            <a-input 
              v-model:value="form.userEmail" 
              placeholder="请输入邮箱" 
              size="large"
              class="custom-input"
            />
          </a-form-item>

          <a-form-item label="验证码">
            <div class="code-row">
              <a-input 
                v-model:value="form.code" 
                placeholder="请输入验证码" 
                size="large"
                class="custom-input code-input"
              />
              <a-button 
                type="default" 
                @click="handleSendCode" 
                size="large" 
                class="send-code-button"
              >
                发送验证码
              </a-button>
            </div>
          </a-form-item>

          <a-form-item>
            <a-button 
              type="primary" 
              block 
              @click="handleRegister" 
              size="large"
              class="register-button"
            >
              立即注册
            </a-button>
          </a-form-item>
        </a-form>
        
        <div class="footer-links">
          <a @click="$router.push('/login')" class="link">已有账户？立即登录</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { sendVerificationCode, register } from '@/api/user'; 
import { message } from 'ant-design-vue'; 

const router = useRouter();

const form = reactive({
  userName: '',
  userPassword: '',
  userEmail: '',
  code: ''
});

const showPassword = ref(false);

const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

const handleSendCode = async () => {
  if (!form.userEmail) {
    message.warning('Please enter your email');
    return;
  }

  try {
    const res = await sendVerificationCode(form.userEmail);
    if (res.data.success) {
      message.success(res.data.data || 'Verification code sent');
    } else {
      message.error(res.data.message || 'Failed to send verification code');
    }
  } catch (e) {
    console.error('Error sending verification code:', e);
    message.error('Failed to send verification code');
  }
};

const handleRegister = async () => {
  if (!form.userName || !form.userPassword || !form.userEmail || !form.code) {
    message.warning('Please fill in all required information');
    return;
  }

  try {
    const res = await register(
      form.userName,
      form.userPassword,
      form.userEmail,
      form.code
    );
    if (res.data.success) {
      message.success(res.data.data || 'Registration successful');
      router.push('/login');
    } else {
      message.error(res.data.message || 'Registration failed');
    }
  } catch (e) {
    console.error('Error during registration:', e);
    message.error('Registration failed');
  }
};
</script>

<style scoped>
.register-container {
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

/* 主注册卡片 */
.register-card {
  max-width: 450px;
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

.register-form {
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

/* 验证码行布局 */
.code-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.code-input {
  flex: 1;
}

.send-code-button {
  height: 48px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #fff !important;
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
  flex-shrink: 0;
  min-width: 120px;
}

.send-code-button:hover {
  background: rgba(255, 255, 255, 0.25) !important;
  border-color: rgba(255, 255, 255, 0.4) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 注册按钮 */
.register-button {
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

.register-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.register-button:hover::before {
  left: 100%;
}

.register-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.register-button:active {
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

/* 响应式设计 */
@media (max-width: 768px) {
  .register-container {
    padding: 0;
  }
  
  .register-card {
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
  
  .code-row {
    flex-direction: column;
    gap: 12px;
  }
  
  .send-code-button {
    width: 100%;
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
  .register-button,
  .send-code-button {
    height: 44px !important;
  }
}
</style>