//src/store/auth.ts
import { defineStore } from 'pinia';
import { ref, watch, computed } from 'vue';
import router from '@/router';

interface UserInfo {
  userId: number;
  userName: string;
  userPassword: string;
  userEmail: string;
  userPhoto: string;
  isManager: number; // 0-普通用户, 1-管理员
  state: number;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserInfo | null>(null);

  function loadUserFromStorage() {
    try {
      const raw = localStorage.getItem('user');
      if (raw) {
        user.value = JSON.parse(raw);
      }
    } catch {
      user.value = null;
    }
  }

  loadUserFromStorage();

  watch(
    user,
    (newVal) => {
      if (newVal) {
        localStorage.setItem('user', JSON.stringify(newVal));
      } else {
        localStorage.removeItem('user');
      }
    },
    { deep: true }
  );

  const isLoggedIn = computed(() => user.value !== null);
  const isAdmin = computed(() => user.value?.isManager === 1);

  function setUser(info: UserInfo) {
    user.value = info;
  }

  function clearUser() {
    user.value = null;
    localStorage.removeItem('user'); 
    window.location.href = '/';
  }

  return { user, setUser, clearUser, isLoggedIn, isAdmin, loadUserFromStorage };
});