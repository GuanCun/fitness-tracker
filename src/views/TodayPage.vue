<template>
  <div class="today-page">
    <!-- 顶部推荐区域 -->
    <div class="recommend-card">
      <div class="recommend-header">
        <div class="recommend-title">今日推荐：{{ currentTemplate.name }}</div>
        <div class="recommend-subtitle">本周节律：{{ weekRhythm }}</div>
      </div>
      
      <!-- 训练类型切换 -->
      <div class="training-tabs">
        <button 
          v-for="template in templates" 
          :key="template.id"
          :class="['tab-btn', { active: currentTemplate.id === template.id }]"
          @click="switchTemplate(template.id)"
        >
          {{ template.name }}
        </button>
      </div>
    </div>

    <!-- 训练内容卡片 -->
    <div class="training-card">
      <pre class="training-content">{{ currentTemplate.content }}</pre>
      
      <!-- 完成状态选择 -->
      <div class="completion-section">
        <div class="section-title">完成情况</div>
        <div class="completion-buttons">
          <button
            v-for="state in states"
            :key="state.value"
            :class="['completion-btn', { active: todayRecord.trainingStatus === state.value }]"
            @click="updateTrainingStatus(state.value)"
          >
            <span class="icon">{{ state.icon }}</span>
            <span class="label">{{ state.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 固定习惯卡片 -->
    <div class="habits-card">
      <div class="section-title">每日习惯</div>
      <div class="habit-list">
        <div 
          v-for="habit in habits" 
          :key="habit.id"
          :class="['habit-item', { checked: todayRecord.habits?.[habit.id] }]"
          @click="toggleHabit(habit.id)"
        >
          <span class="checkbox">{{ todayRecord.habits?.[habit.id] ? '✅' : '☐' }}</span>
          <div class="habit-info">
            <div class="habit-name">{{ habit.name }}</div>
            <div class="habit-desc">{{ habit.description }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 保存提示 -->
    <div v-if="saveMessage" class="save-message">{{ saveMessage }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { 
  trainingTemplates, 
  dailyHabits, 
  completionStates,
  getTodayRecommendation,
  getWeekRhythm,
  getTodayDate
} from '../utils/config'
import { getCheckInRecord, saveCheckInRecord } from '../utils/db'

// 数据
const currentTemplateId = ref('upperBody')
const todayRecord = ref({
  date: getTodayDate(),
  trainingType: 'upperBody',
  trainingStatus: 0,
  habits: {}
})
const saveMessage = ref('')

// 计算属性
const templates = computed(() => Object.values(trainingTemplates))
const currentTemplate = computed(() => trainingTemplates[currentTemplateId.value])
const states = computed(() => Object.values(completionStates))
const habits = computed(() => dailyHabits)
const weekRhythm = computed(() => getWeekRhythm())

// 方法
const switchTemplate = (templateId) => {
  currentTemplateId.value = templateId
  todayRecord.value.trainingType = templateId
  saveRecord()
}

const updateTrainingStatus = (status) => {
  todayRecord.value.trainingStatus = status
  saveRecord()
}

const toggleHabit = (habitId) => {
  if (!todayRecord.value.habits) {
    todayRecord.value.habits = {}
  }
  todayRecord.value.habits[habitId] = !todayRecord.value.habits[habitId]
  saveRecord()
}

const saveRecord = async () => {
  try {
    // 将响应式对象转换为普通对象，避免 IndexedDB 克隆错误
    const recordToSave = JSON.parse(JSON.stringify(todayRecord.value))
    await saveCheckInRecord(recordToSave)
    showSaveMessage('已保存')
  } catch (error) {
    console.error('保存失败:', error)
    showSaveMessage('保存失败')
  }
}

const showSaveMessage = (message) => {
  saveMessage.value = message
  setTimeout(() => {
    saveMessage.value = ''
  }, 1500)
}

const loadTodayRecord = async () => {
  const today = getTodayDate()
  const record = await getCheckInRecord(today)
  
  if (record) {
    todayRecord.value = record
    currentTemplateId.value = record.trainingType
  } else {
    // 使用今日推荐
    const recommended = getTodayRecommendation()
    currentTemplateId.value = recommended.id
    todayRecord.value.trainingType = recommended.id
  }
}

// 生命周期
onMounted(async () => {
  await loadTodayRecord()
})
</script>

<style scoped>
.today-page {
  padding: 16px;
  padding-bottom: 80px;
}

.recommend-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.recommend-header {
  margin-bottom: 16px;
}

.recommend-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.recommend-subtitle {
  font-size: 14px;
  color: #666;
}

.training-tabs {
  display: flex;
  gap: 12px;
}

.tab-btn {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  font-size: 15px;
  color: #333;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn.active {
  background: #07c160;
  color: white;
  border-color: #07c160;
}

.training-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.training-content {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  font-size: 15px;
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
  margin: 0 0 20px 0;
  padding: 12px;
  background: #f7f7f7;
  border-radius: 8px;
}

.completion-section {
  margin-top: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.completion-buttons {
  display: flex;
  gap: 12px;
}

.completion-btn {
  flex: 1;
  padding: 12px 8px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.completion-btn.active {
  border-color: #07c160;
  background: #f0f9ff;
}

.completion-btn .icon {
  font-size: 24px;
}

.completion-btn .label {
  font-size: 13px;
  color: #666;
}

.habits-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.habit-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.habit-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.habit-item:active {
  background: #f5f5f5;
}

.checkbox {
  font-size: 24px;
  flex-shrink: 0;
}

.habit-info {
  flex: 1;
}

.habit-name {
  font-size: 15px;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.habit-desc {
  font-size: 13px;
  color: #999;
}

.save-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  z-index: 1000;
}
</style>
