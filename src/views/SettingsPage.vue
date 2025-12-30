<template>
  <div class="settings-page">
    <div class="page-header">
      <h1>设置</h1>
    </div>

    <!-- 数据管理 -->
    <div class="section">
      <div class="section-title">数据管理</div>
      
      <div class="setting-item" @click="handleExport">
        <div class="setting-info">
          <div class="setting-name">导出数据</div>
          <div class="setting-desc">将数据导出为 JSON 文件</div>
        </div>
        <div class="setting-action">📤</div>
      </div>

      <div class="setting-item" @click="triggerImport">
        <div class="setting-info">
          <div class="setting-name">导入数据</div>
          <div class="setting-desc">从 JSON 文件恢复数据</div>
        </div>
        <div class="setting-action">📥</div>
      </div>
      <input
        ref="fileInput"
        type="file"
        accept=".json"
        style="display: none"
        @change="handleImport"
      />

      <div v-if="lastBackupDate" class="backup-info">
        最近备份：{{ lastBackupDate }}
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="section">
      <div class="section-title">统计信息</div>
      
      <div class="stat-grid">
        <div class="stat-box">
          <div class="stat-label">打卡天数</div>
          <div class="stat-number">{{ totalRecords }}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">里程碑</div>
          <div class="stat-number">{{ achievedMilestones }} / {{ totalMilestones }}</div>
        </div>
      </div>
    </div>

    <!-- 危险操作 -->
    <div class="section">
      <div class="section-title danger">危险操作</div>
      
      <div class="setting-item danger" @click="confirmClearData">
        <div class="setting-info">
          <div class="setting-name">清空所有数据</div>
          <div class="setting-desc">此操作不可恢复</div>
        </div>
        <div class="setting-action">🗑️</div>
      </div>
    </div>

    <!-- 关于 -->
    <div class="section">
      <div class="section-title">关于</div>
      <div class="about-text">
        <p>健身进度应用 v1.0.0</p>
        <p>一个低焦虑、可持续的个人健身进度工具</p>
      </div>
    </div>

    <!-- 提示消息 -->
    <div v-if="message" :class="['message', messageType]">{{ message }}</div>

    <!-- 确认对话框 -->
    <div v-if="showConfirm" class="confirm-overlay" @click="cancelConfirm">
      <div class="confirm-dialog" @click.stop>
        <div class="confirm-title">{{ confirmTitle }}</div>
        <div class="confirm-text">{{ confirmText }}</div>
        <div class="confirm-buttons">
          <button class="btn-cancel" @click="cancelConfirm">取消</button>
          <button class="btn-confirm" @click="executeConfirm">确认</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { exportData, importData, clearAllData, getAllCheckInRecords, getAllMilestones } from '../utils/db'

const fileInput = ref(null)
const lastBackupDate = ref('')
const totalRecords = ref(0)
const totalMilestones = ref(0)
const achievedMilestones = ref(0)
const message = ref('')
const messageType = ref('success')
const showConfirm = ref(false)
const confirmTitle = ref('')
const confirmText = ref('')
const confirmAction = ref(null)

const showMessage = (text, type = 'success') => {
  message.value = text
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 2000)
}

const handleExport = async () => {
  try {
    const data = await exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fitness-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    
    lastBackupDate.value = new Date().toLocaleString('zh-CN')
    localStorage.setItem('lastBackupDate', lastBackupDate.value)
    
    showMessage('数据导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    showMessage('导出失败', 'error')
  }
}

const triggerImport = () => {
  fileInput.value.click()
}

const handleImport = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  try {
    const text = await file.text()
    const data = JSON.parse(text)
    
    // 显示确认对话框
    confirmTitle.value = '导入数据'
    confirmText.value = '导入将覆盖现有数据，是否继续？'
    confirmAction.value = async () => {
      await importData(data, 'overwrite')
      await loadStats()
      showMessage('数据导入成功')
      event.target.value = ''
    }
    showConfirm.value = true
  } catch (error) {
    console.error('导入失败:', error)
    showMessage('导入失败，请检查文件格式', 'error')
    event.target.value = ''
  }
}

const confirmClearData = () => {
  confirmTitle.value = '清空数据'
  confirmText.value = '此操作将删除所有打卡记录和里程碑，且不可恢复，确定要继续吗？'
  confirmAction.value = async () => {
    await clearAllData()
    await loadStats()
    showMessage('数据已清空')
  }
  showConfirm.value = true
}

const executeConfirm = async () => {
  if (confirmAction.value) {
    await confirmAction.value()
  }
  cancelConfirm()
}

const cancelConfirm = () => {
  showConfirm.value = false
  confirmTitle.value = ''
  confirmText.value = ''
  confirmAction.value = null
}

const loadStats = async () => {
  const records = await getAllCheckInRecords()
  const milestones = await getAllMilestones()
  
  totalRecords.value = records.length
  totalMilestones.value = milestones.length
  achievedMilestones.value = milestones.filter(m => m.achieved).length
}

onMounted(async () => {
  lastBackupDate.value = localStorage.getItem('lastBackupDate') || '从未备份'
  await loadStats()
})
</script>

<style scoped>
.settings-page {
  padding: 16px;
  padding-bottom: 80px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 14px;
  color: #999;
  margin-bottom: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.section-title.danger {
  color: #ff4d4f;
}

.setting-item {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s;
}

.setting-item:active {
  transform: scale(0.98);
  background: #f5f5f5;
}

.setting-item.danger {
  border: 1px solid #ffccc7;
}

.setting-info {
  flex: 1;
}

.setting-name {
  font-size: 16px;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.setting-desc {
  font-size: 13px;
  color: #999;
}

.setting-action {
  font-size: 24px;
}

.backup-info {
  font-size: 13px;
  color: #999;
  text-align: center;
  margin-top: 8px;
}

.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.stat-box {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  text-align: center;
}

.stat-label {
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  color: #07c160;
}

.about-text {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.about-text p {
  margin: 8px 0;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.message.success {
  background: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.message.error {
  background: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.confirm-dialog {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 85%;
  max-width: 400px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.confirm-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.confirm-text {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 24px;
}

.confirm-buttons {
  display: flex;
  gap: 12px;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  border: none;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:active {
  background: #e0e0e0;
}

.btn-confirm {
  background: #07c160;
  color: white;
}

.btn-confirm:active {
  background: #06ad56;
}
</style>
