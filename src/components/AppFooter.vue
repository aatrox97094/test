<template>
  <a-layout-footer class="app-footer">
    <div class="footer-content">
      学习平台 ©2025
    </div>
  </a-layout-footer>
</template>

<script setup lang="ts">
// No specific script logic needed for this simple footer component
</script>

<style scoped>
/* Footer styles */
.app-footer {
  width: 100%;
  text-align: center;
  /* Consistent with a clean, light background. Using a very light gray for subtle separation. */
  background: #f8f8f8; 
  padding: 20px 0; /* Simple, balanced padding */
  /* Removed wave-related positioning and overflow */
  position: relative; /* Keep relative for potential future content */
  margin-top: auto; /* Ensures footer stays at the bottom in a flex column layout */
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.03); /* Subtle top shadow, similar to header's lack of shadow but for separation */
}

.footer-content {
  /* Consistent font family with the header */
  font-family: 'Poppins', sans-serif;
  color: #555; /* Consistent with header's default navigation text color */
  font-size: 0.95rem; /* Slightly adjusted for readability */
  font-weight: 500; /* Consistent with header's auth text */
  padding: 0; /* Ensure no extra padding */
}
</style>
