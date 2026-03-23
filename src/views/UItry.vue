
<template>
  <div class="welcome-fullscreen">
    <h1>Welcome</h1>
  </div>
</template>
<script setup lang="ts">
import { onMounted } from 'vue';
const dis = 100;
onMounted(()=>{
    window.scrollTo({
        top:dis
    })
})
</script>
<style scoped>
.welcome-fullscreen {
  width: 100vw;
  min-height: 100vh;
  padding-top: 60px; /* 把内容整体往下推 60px（等于 Header 高度） */
  box-sizing: border-box;
  background: linear-gradient(to bottom, #4f46e5, #7c3aed);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
}
</style>