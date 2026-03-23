<template>
  <header class="header">
    <div class="logo">CodeingHUB</div>

    <nav class="nav">
      <ul class="menu"> 
        
        <li :class="{ active: current === 'home' }" @click="goTo('home')">{{ menuText.home }}</li>
        <li :class="{ active: current === 'articles' }" @click="goTo('articles')">{{ menuText.articles }}</li>
        <li :class="{ active: current === 'oj' }" @click="goTo('problems')">{{ menuText.oj }}</li>
        <li :class="{ active: current === 'graph' }" @click="goTo('graph')">{{ menuText.graph }}</li>
        <li v-if="isAdmin" 
            :class="{ active: current === 'manage' }" 
            @click="goTo('manage')">
          {{ menuText.manage }}
        </li>
      </ul>
    </nav>

    <div class="user-section" ref="userSectionRef">
      <template v-if="!user">
        <span class="auth-text" @click="goToLogin">{{ authText.login }}</span>
        <span class="auth-separator">|</span>
        <span class="auth-text" @click="goToRegister">{{ authText.register }}</span>
      </template>
      <template v-else>
        <div class="user-info" @click="toggleDropdown">
          <img :src="photoUrl" class="avatar" />
          <span class="username">{{ user.userName }}</span>
          <span class="dropdown-arrow" :class="{ 'rotated': dropdownVisible }">▼</span>
        </div>
        <ul class="dropdown" :class="{ 'show': dropdownVisible }" @click.stop>
          <li @click="goToProfile">Profile</li>
          <li @click="logout">Logout</li>
        </ul>
      </template>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, watchEffect, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { storeToRefs } from 'pinia'
import { getUserPhoto } from '@/api/user'

const router = useRouter()
const route = useRoute()
const current = ref('home')

const userSectionRef = ref<HTMLElement | null>(null);

const dropdownVisible = ref(false)

watchEffect(() => {
  const path = route.path;
  if (path === '/') {
    current.value = 'home';
  } else if (path.startsWith('/articles')) {
    current.value = 'articles';
  } else if (path.startsWith('/problems')) {
    current.value = 'oj';
  } else if (path.startsWith('/graph')) {
    current.value = 'graph';
  } else if(path.startsWith('/manage')) {
    current.value = 'manage';
  }else {
    current.value = '';
  }
});

function goTo(key: string) {
  let targetPath = '';
  switch (key) {
    case 'home': targetPath = '/'; break;
    case 'articles': targetPath = '/articles'; break;
    case 'problems': targetPath = '/problems'; break;
    case 'graph': targetPath = '/graph'; break;
    case 'manage': targetPath = '/manage'; break;
    default: targetPath = '/';
  }
  router.push(targetPath);
}

const auth = useAuthStore()
const { user,isAdmin } = storeToRefs(auth)
const photoUrl = ref<string>('')

let currentPhotoUrl: string | null = null;

async function updatePhoto() {
  if (!user.value) {
    if (currentPhotoUrl) {
      URL.revokeObjectURL(currentPhotoUrl);
      currentPhotoUrl = null;
    }
    photoUrl.value = '';
    return;
  }

  try {
    const res = await getUserPhoto(user.value.userName);
    const blob = res.data as Blob;

    if (currentPhotoUrl) {
      URL.revokeObjectURL(currentPhotoUrl);
    }
    currentPhotoUrl = URL.createObjectURL(blob);
    photoUrl.value = currentPhotoUrl;
  } catch (error) {
    console.error("Failed to fetch user photo:", error);
    photoUrl.value = 'https://via.placeholder.com/32x32?text=NA';
    if (currentPhotoUrl) {
      URL.revokeObjectURL(currentPhotoUrl);
      currentPhotoUrl = null;
    }
  }
}

watch(user, () => {
  updatePhoto();
}, { immediate: true });

onMounted(() => {
  updatePhoto();
  document.addEventListener('click', handleOutsideClick);
});

onBeforeUnmount(() => {
  if (currentPhotoUrl) {
    URL.revokeObjectURL(currentPhotoUrl);
  }
  document.removeEventListener('click', handleOutsideClick);
});

function toggleDropdown(event: MouseEvent) {
  event.stopPropagation();
  dropdownVisible.value = !dropdownVisible.value
}

function handleOutsideClick(event: MouseEvent) {
  if (userSectionRef.value && !userSectionRef.value.contains(event.target as Node)) {
    dropdownVisible.value = false;
  }
}

function goToLogin() {
  router.push('/login')
}
function goToRegister() {
  router.push('/register')
}
function goToProfile() {
  router.push('/profile')
  dropdownVisible.value = false;
}
function logout() {
  auth.clearUser()
  router.push('/')
  dropdownVisible.value = false;
}

const capitalizeFirstLetter = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const menuText = computed(() => ({
  home: capitalizeFirstLetter('home'),
  articles: capitalizeFirstLetter('articles'),
  oj: capitalizeFirstLetter('o.judge'),
  graph: capitalizeFirstLetter('graph'),
  manage : capitalizeFirstLetter('manage')
}));

const authText = computed(() => ({
  login: capitalizeFirstLetter('login'),
  register: capitalizeFirstLetter('register')
}));
</script>

<style scoped>


.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  height: 64px;
  background-color: transparent; /* 背景透明 */
  border-bottom: none; /* 移除边框 */
  box-shadow: none; /* 移除阴影 */
  z-index: 1000;
  font-family: 'Poppins', sans-serif;
}

.logo {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #222; /* Logo 颜色改为深黑色 */
  text-transform: uppercase;
  margin-right: 30px;
  flex-shrink: 0;
}

.nav {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  margin-right: 20px;
}

.menu {
  list-style: none;
  display: flex;
  gap: 40px;
  padding: 0;
  margin: 0;
  white-space: nowrap;
}

.menu li {
  cursor: pointer;
  font-size: 22px;
  font-weight: 600;
  color: #555; /* 导航文字默认颜色改为深灰色 */
  position: relative;
  transition: color 0.3s ease, transform 0.3s ease;
  line-height: 64px;
  height: 64px;
  display: flex;
  align-items: center;
}

.menu li.active,
.menu li:hover {
  color: #1890ff; /* 悬停和选中时为蓝色，这与透明背景的蓝色小条一致，增加视觉协调性 */
  transform: translateY(-2px);
}

.menu li.active::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 3px;
  background: #1890ff; /* 蓝色小条保持不变 */
  left: 0;
  bottom: -6px;
  transform: scaleX(1);
  transform-origin: bottom center;
  transition: transform 0.3s ease-out;
}

.menu li:not(.active)::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 3px;
  background: #1890ff;
  left: 0;
  bottom: -6px;
  transform: scaleX(0);
  transform-origin: bottom center;
  transition: transform 0.3s ease-out;
}

.user-section {
  display: flex;
  align-items: center;
  position: relative;
  margin-left: 20px;
  flex-shrink: 0;
}

.auth-text {
  color: #555; /* 登录/注册文字默认颜色改为深灰色 */
  font-size: 18px;
  font-weight: 500;
  cursor: pointer;
  padding: 0 10px;
  transition: color 0.3s ease, transform 0.3s ease;
  font-family: 'Poppins', sans-serif;
}

.auth-text:hover {
  color: #1890ff; /* 悬停时为蓝色 */
  transform: translateY(-2px);
}

.auth-separator {
  color: #888; /* 分隔符颜色改为中灰色 */
  margin: 0 5px;
  font-size: 14px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 5px 0;
  height: 64px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  margin-right: 10px;
  object-fit: cover;
  border: 1px solid #ccc; /* 头像边框改为浅灰色 */
  flex-shrink: 0;
}

.username {
  color: #333; /* 用户名颜色改为黑色 */
  font-weight: 500;
  margin-right: 8px;
  white-space: nowrap;
  font-size: 16px;
  font-family: 'Poppins', sans-serif;
}

.dropdown-arrow {
  font-size: 12px;
  color: #555; /* 箭头颜色改为深灰色 */
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}

.dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 5px);
  background: #fff; /* 下拉框背景保持白色，以确保其内部文字清晰 */
  backdrop-filter: none; /* 移除毛玻璃效果 */
  border: 1px solid #eee; /* 添加细边框 */
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1); /* 调整阴影 */
  list-style: none;
  padding: 8px 0;
  margin: 0;
  border-radius: 8px;
  min-width: 150px;
  z-index: 1001;

  opacity: 0;
  transform: translateY(-5px);
  pointer-events: none;
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.dropdown.show {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.dropdown li {
  padding: 10px 20px;
  cursor: pointer;
  color: #333; 
  font-size: 15px;
  transition: background-color 0.2s ease, color 0.2s ease;
  font-weight: 500;
  font-family: 'Poppins', sans-serif;
}

.dropdown li:hover {
  background-color: #f5f5f5;
  color: #1890ff;
}
</style>