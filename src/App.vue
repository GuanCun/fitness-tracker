<template>
  <div id="app">
    <div class="app-container">
      <!-- 离线提示 -->
      <offline-indicator />
      
      <!-- 页面内容 -->
      <router-view />
      
      <!-- 底部导航 -->
      <div class="tabbar">
        <router-link to="/" class="tabbar-item" :class="{ active: $route.path === '/' }">
          <div class="tabbar-icon">📝</div>
          <div class="tabbar-label">今日</div>
        </router-link>
        
        <router-link to="/milestone" class="tabbar-item" :class="{ active: $route.path === '/milestone' }">
          <div class="tabbar-icon">🏆</div>
          <div class="tabbar-label">里程碑</div>
        </router-link>
        
        <router-link to="/settings" class="tabbar-item" :class="{ active: $route.path === '/settings' }">
          <div class="tabbar-icon">⚙️</div>
          <div class="tabbar-label">设置</div>
        </router-link>
      </div>
      
      <!-- 安装提示 -->
      <install-prompt />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { initDB } from './utils/db'
import OfflineIndicator from './components/OfflineIndicator.vue'
import InstallPrompt from './components/InstallPrompt.vue'

onMounted(async () => {
  // 初始化数据库
  await initDB()
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #f5f5f5;
}

#app {
  min-height: 100vh;
}

.app-container {
  max-width: 750px;
  margin: 0 auto;
  position: relative;
  min-height: 100vh;
  background: #f5f5f5;
}

.tabbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  height: 60px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
  z-index: 100;
  border-top: 1px solid #f0f0f0;
}

.tabbar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #999;
  transition: color 0.2s;
  padding: 8px 0;
}

.tabbar-item.active {
  color: #07c160;
}

.tabbar-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.tabbar-label {
  font-size: 12px;
}
</style>
