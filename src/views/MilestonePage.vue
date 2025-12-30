<template>
  <div class="milestone-page">
    <div class="page-header">
      <h1>里程碑</h1>
      <p class="subtitle">记录你的成长轨迹</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-card">
      <div class="stat-item">
        <div class="stat-value">{{ streakDays }}</div>
        <div class="stat-label">连续打卡</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ totalDays }}</div>
        <div class="stat-label">累计天数</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ achievedCount }}</div>
        <div class="stat-label">已达成</div>
      </div>
    </div>

    <!-- 里程碑列表 -->
    <div class="milestone-list">
      <div
        v-for="milestone in milestones"
        :key="milestone.id"
        :class="['milestone-item', { achieved: milestone.achieved }]"
      >
        <div class="milestone-icon">{{ milestone.icon }}</div>
        <div class="milestone-content">
          <div class="milestone-name">{{ milestone.name }}</div>
          <div class="milestone-desc">{{ milestone.description }}</div>
          <div v-if="milestone.achieved" class="milestone-date">
            达成于 {{ formatDate(milestone.achievedDate) }}
          </div>
        </div>
        <div v-if="milestone.achieved" class="achieved-badge">✓</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getAllMilestones, getAllCheckInRecords } from '../utils/db'
import { checkAndUpdateMilestones } from '../utils/milestones'
import { calculateStreak } from '../utils/config'

const milestones = ref([])
const records = ref([])

const streakDays = computed(() => calculateStreak(records.value))
const totalDays = computed(() => records.value.length)
const achievedCount = computed(() => milestones.value.filter(m => m.achieved).length)

const formatDate = (isoString) => {
  if (!isoString) return ''
  const date = new Date(isoString)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const loadData = async () => {
  // 先检查并更新里程碑
  await checkAndUpdateMilestones()
  
  // 加载数据
  milestones.value = await getAllMilestones()
  records.value = await getAllCheckInRecords()
  
  // 按达成状态排序（已达成在前）
  milestones.value.sort((a, b) => {
    if (a.achieved && !b.achieved) return -1
    if (!a.achieved && b.achieved) return 1
    return 0
  })
}

onMounted(async () => {
  await loadData()
})
</script>

<style scoped>
.milestone-page {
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
  margin: 0 0 8px 0;
}

.subtitle {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-around;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: #07c160;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #999;
}

.milestone-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.milestone-item {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: flex-start;
  gap: 12px;
  position: relative;
  opacity: 0.5;
  transition: opacity 0.2s;
}

.milestone-item.achieved {
  opacity: 1;
}

.milestone-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.milestone-content {
  flex: 1;
}

.milestone-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.milestone-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.milestone-date {
  font-size: 12px;
  color: #07c160;
  margin-top: 8px;
}

.achieved-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #07c160;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
}
</style>
