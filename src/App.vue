<template>
<div class="app" :class="{ 'auth-page': isAuthPage }">
    <AppHeader/>
    <RouterView/>
    <AppFooter/>
</div>
</template>

<script setup lang="ts">
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from './store/auth'
import { computed } from 'vue'

const auth = useAuthStore()
auth.loadUserFromStorage()
const route = useRoute()

// 检测是否为认证页面（注册/登录）
const isAuthPage = computed(() => {
  return route.path === '/register' || route.path === '/login'
})
</script>

<style>
/* 全局样式重置 - 去除页面默认边距 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow-x: hidden;
}

#app {
  width: 100%;
  min-height: 100vh;
}
</style>

<style scoped>
.app {
  min-height: 100vh;
  background-color: #f7f7f7; /* 深灰 */
  color: #000000; /* 全局文字白色 */
}

/* 认证页面样式 */
.app.auth-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

/* 认证页面的Header样式 */
.app.auth-page :deep(.header) {
  background: rgba(102, 126, 234, 0.2);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 32px rgba(0, 0, 0, 0.1);
}

.app.auth-page :deep(.logo) {
  color: #ffffff !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.app.auth-page :deep(.menu li) {
  color: rgba(255, 255, 255, 0.8) !important;
}

.app.auth-page :deep(.menu li.active),
.app.auth-page :deep(.menu li:hover) {
  color: #ffffff !important;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.app.auth-page :deep(.menu li.active::after),
.app.auth-page :deep(.menu li:not(.active)::after) {
  background: #ffffff !important;
}

.app.auth-page :deep(.auth-text) {
  color: rgba(255, 255, 255, 0.8) !important;
}

.app.auth-page :deep(.auth-text:hover) {
  color: #ffffff !important;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.app.auth-page :deep(.auth-separator) {
  color: rgba(255, 255, 255, 0.6) !important;
}

.app.auth-page :deep(.username) {
  color: #ffffff !important;
}

.app.auth-page :deep(.dropdown-arrow) {
  color: rgba(255, 255, 255, 0.8) !important;
}

/* 认证页面的Footer样式 */
.app.auth-page :deep(.app-footer) {
  background: rgba(102, 126, 234, 0.2) !important;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 -4px 32px rgba(0, 0, 0, 0.1);
}

.app.auth-page :deep(.footer-content) {
  color: rgba(255, 255, 255, 0.8) !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
