<template>
  <div class="milestone-page">
    <div class="page-header">
      <h1>里程碑</h1>
      <p class="subtitle">记录你的成长轨迹</p>
    </div>

    <!-- 打卡节律日历 -->
    <div class="calendar-card">
      <div class="card-title">本月打卡节律</div>
      <div class="calendar-grid">
        <div class="calendar-header">
          <div v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day" class="weekday">
            {{ day }}
          </div>
        </div>
        <div class="calendar-body">
          <div
            v-for="cell in calendarCells"
            :key="cell.date || cell.index"
            :class="[
              'calendar-cell',
              { 'has-record': cell.hasRecord },
              { 'is-today': cell.isToday },
              { 'empty': cell.empty }
            ]"
          >
            <span v-if="!cell.empty" class="day-number">{{ cell.day }}</span>
            <span v-if="cell.hasRecord" class="record-dot"></span>
          </div>
        </div>
      </div>
      
      <div class="calendar-legend">
        <div class="legend-item">
          <span class="legend-dot has-record"></span>
          <span>有打卡</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot is-today"></span>
          <span>今天</span>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-card">
      <div class="stat-item">
        <div class="stat-value">{{ streakDays }}</div>
        <div class="stat-label">连续打卡</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ thisWeekDays }}</div>
        <div class="stat-label">本周天数</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ thisMonthDays }}</div>
        <div class="stat-label">本月天数</div>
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

// 本周打卡天数
const thisWeekDays = computed(() => {
  const today = new Date()
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - today.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  
  return records.value.filter(r => {
    const recordDate = new Date(r.date)
    return recordDate >= startOfWeek && recordDate <= today
  }).length
})

// 本月打卡天数
const thisMonthDays = computed(() => {
  const today = new Date()
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  
  return records.value.filter(r => {
    const recordDate = new Date(r.date)
    return recordDate >= startOfMonth && recordDate <= today
  }).length
})

// 生成日历单元格
const calendarCells = computed(() => {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  
  // 获取本月第一天和最后一天
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  // 本月第一天是星期几 (0-6)
  const firstDayOfWeek = firstDay.getDay()
  
  // 本月天数
  const daysInMonth = lastDay.getDate()
  
  // 总共需要的单元格数
  const totalCells = firstDayOfWeek + daysInMonth
  const cells = []
  
  // 创建记录日期的 Set 便于快速查找
  const recordDates = new Set(records.value.map(r => r.date))
  const todayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  
  for (let i = 0; i < totalCells; i++) {
    if (i < firstDayOfWeek) {
      // 前置空格
      cells.push({ 
        index: i,
        date: null, 
        day: null, 
        hasRecord: false, 
        isToday: false, 
        empty: true 
      })
    } else {
      const day = i - firstDayOfWeek + 1
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      
      cells.push({
        index: i,
        date: dateStr,
        day: day,
        hasRecord: recordDates.has(dateStr),
        isToday: dateStr === todayStr,
        empty: false
      })
    }
  }
  
  return cells
})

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

/* 日历卡片 */
.calendar-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.calendar-grid {
  margin-bottom: 12px;
}

.calendar-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 8px;
}

.weekday {
  text-align: center;
  font-size: 12px;
  color: #666;
  padding: 4px;
  font-weight: 500;
}

.calendar-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.calendar-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: #f5f5f5;
  position: relative;
  font-size: 14px;
}

.calendar-cell.empty {
  background: transparent;
}

.calendar-cell.has-record {
  background: #d4f4dd;
  border: 1px solid #07c160;
}

.calendar-cell.is-today {
  border: 2px solid #ff6b00;
  font-weight: 600;
}

.calendar-cell.has-record.is-today {
  background: #d4f4dd;
  border: 2px solid #ff6b00;
}

.day-number {
  font-size: 13px;
  color: #333;
  position: relative;
  z-index: 1;
}

.record-dot {
  position: absolute;
  bottom: 4px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #07c160;
}

.calendar-legend {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eee;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.legend-dot {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: #f5f5f5;
}

.legend-dot.has-record {
  background: #d4f4dd;
  border: 1px solid #07c160;
}

.legend-dot.is-today {
  background: #f5f5f5;
  border: 2px solid #ff6b00;
}

/* 统计卡片 */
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

/* 里程碑列表 */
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
