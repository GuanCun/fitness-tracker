<template>
  <div v-if="showInstall" class="install-prompt">
    <div class="install-content">
      <p>📱 添加到主屏幕，离线也能用！</p>
      <div class="install-buttons">
        <button @click="install" class="install-btn">安装</button>
        <button @click="dismiss" class="dismiss-btn">稍后</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const showInstall = ref(false)
let deferredPrompt = null

onMounted(() => {
  window.addEventListener('beforeinstallprompt', (e) => {
    // 阻止默认提示
    e.preventDefault()
    deferredPrompt = e
    
    // 检查是否已经安装或已拒绝
    const dismissed = localStorage.getItem('pwa-install-dismissed')
    const now = Date.now()
    
    if (!dismissed || now > parseInt(dismissed)) {
      showInstall.value = true
    }
  })
  
  // 检测是否已安装
  window.addEventListener('appinstalled', () => {
    showInstall.value = false
    localStorage.removeItem('pwa-install-dismissed')
  })
})

const install = async () => {
  if (!deferredPrompt) return
  
  deferredPrompt.prompt()
  const { outcome } = await deferredPrompt.userChoice
  
  if (outcome === 'accepted') {
    console.log('用户接受安装')
  }
  
  deferredPrompt = null
  showInstall.value = false
}

const dismiss = () => {
  showInstall.value = false
  // 7天内不再提示
  const dismissedUntil = Date.now() + 7 * 24 * 60 * 60 * 1000
  localStorage.setItem('pwa-install-dismissed', dismissedUntil.toString())
}
</script>

<style scoped>
.install-prompt {
  position: fixed;
  bottom: 80px;
  left: 12px;
  right: 12px;
  z-index: 1000;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.install-content {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.install-content p {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
  text-align: center;
}

.install-buttons {
  display: flex;
  gap: 8px;
}

.install-btn,
.dismiss-btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.install-btn {
  background: #07c160;
  color: white;
  font-weight: 600;
}

.install-btn:active {
  background: #06ad56;
}

.dismiss-btn {
  background: #f5f5f5;
  color: #666;
}

.dismiss-btn:active {
  background: #e0e0e0;
}
</style>
