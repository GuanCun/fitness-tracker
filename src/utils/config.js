// 训练模板配置
export const trainingTemplates = {
  upperBody: {
    id: 'upperBody',
    name: '上肢核心',
    recommendDays: [1, 3], // 周一、周三
    content: `上肢核心

上肢
- 俯卧撑（可跪）× 8～10
- 划船（弹力带 / 门框）× 10～12

核心
- 平板支撑 × 20～30 秒

提示：
今天只做 1 轮也算完成`
  },
  cardio: {
    id: 'cardio',
    name: '有氧',
    recommendDays: [2, 4], // 周二、周四
    content: `有氧
- 快走 2 公里`
  }
}

// 固定习惯（每天都需要）
export const dailyHabits = [
  {
    id: 'outdoor',
    name: '出门走动 + 晒太阳',
    description: '≥ 15 分钟'
  },
  {
    id: 'diet',
    name: '今日饮食注意',
    description: '不需要填写细节'
  }
]

// 完成状态
export const completionStates = {
  notDone: {
    value: 0,
    label: '未做',
    icon: '❌',
    color: '#999'
  },
  minimum: {
    value: 1,
    label: '最低完成',
    icon: '🟡',
    color: '#faad14'
  },
  normal: {
    value: 2,
    label: '正常完成',
    icon: '✅',
    color: '#52c41a'
  }
}

// 里程碑配置
export const milestoneTemplates = [
  {
    id: 'streak_7',
    name: '连续 7 天有打卡记录',
    description: '连续一周保持打卡',
    icon: '🔥'
  },
  {
    id: 'streak_14',
    name: '连续 2 周未中断节律',
    description: '两周内保持训练节律',
    icon: '⭐'
  },
  {
    id: 'upperBody_2rounds',
    name: '第一次上肢核心完成 2 轮',
    description: '训练强度提升',
    icon: '💪'
  },
  {
    id: 'cardio_easy',
    name: '第一次快走 2 公里后感觉轻松',
    description: '有氧能力提升',
    icon: '🏃'
  },
  {
    id: 'month_1',
    name: '坚持打卡 1 个月',
    description: '养成习惯',
    icon: '🎉'
  },
  {
    id: 'perfect_week',
    name: '完成一周的所有推荐训练',
    description: '本周全部完成',
    icon: '🏆'
  }
]

// 获取今日推荐训练
export function getTodayRecommendation() {
  const today = new Date().getDay() // 0-6, 0 是周日
  
  // 检查是否在推荐日
  if (trainingTemplates.upperBody.recommendDays.includes(today)) {
    return trainingTemplates.upperBody
  } else if (trainingTemplates.cardio.recommendDays.includes(today)) {
    return trainingTemplates.cardio
  }
  
  // 其他日期默认推荐有氧
  return trainingTemplates.cardio
}

// 获取本周节律说明
export function getWeekRhythm() {
  return '力量 / 有氧 交替'
}

// 格式化日期为 YYYY-MM-DD
export function formatDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 获取今日日期字符串
export function getTodayDate() {
  return formatDate(new Date())
}

// 计算连续打卡天数
export function calculateStreak(records) {
  if (!records || records.length === 0) return 0
  
  // 按日期降序排序
  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date))
  
  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < sortedRecords.length; i++) {
    const recordDate = new Date(sortedRecords[i].date)
    recordDate.setHours(0, 0, 0, 0)
    
    const expectedDate = new Date(today)
    expectedDate.setDate(today.getDate() - i)
    expectedDate.setHours(0, 0, 0, 0)
    
    if (recordDate.getTime() === expectedDate.getTime()) {
      streak++
    } else {
      break
    }
  }
  
  return streak
}
