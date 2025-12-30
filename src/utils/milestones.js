// 里程碑检查逻辑
import { getAllCheckInRecords, getAllMilestones, saveMilestone } from './db'
import { milestoneTemplates, calculateStreak } from './config'

// 检查并更新所有里程碑
export async function checkAndUpdateMilestones() {
  const records = await getAllCheckInRecords()
  const existingMilestones = await getAllMilestones()
  
  // 转换为 Map 便于查找
  const milestoneMap = new Map(existingMilestones.map(m => [m.id, m]))
  
  // 检查每个里程碑模板
  for (const template of milestoneTemplates) {
    const isAchieved = checkMilestone(template.id, records)
    
    let milestone = milestoneMap.get(template.id)
    
    if (!milestone) {
      // 创建新里程碑
      milestone = {
        ...template,
        achieved: isAchieved,
        achievedDate: isAchieved ? new Date().toISOString() : null
      }
    } else if (!milestone.achieved && isAchieved) {
      // 更新为已达成
      milestone.achieved = true
      milestone.achievedDate = new Date().toISOString()
    }
    
    await saveMilestone(milestone)
  }
}

// 检查单个里程碑是否达成
function checkMilestone(milestoneId, records) {
  switch (milestoneId) {
    case 'streak_7':
      return checkStreak(records, 7)
    
    case 'streak_14':
      return checkStreak(records, 14)
    
    case 'upperBody_2rounds':
      // 检查是否有记录标注完成 2 轮（这个需要用户手动在备注里说明，暂时简化为检查是否有正常完成的上肢核心）
      return records.some(r => r.trainingType === 'upperBody' && r.trainingStatus === 2)
    
    case 'cardio_easy':
      // 检查是否有正常完成的有氧
      return records.some(r => r.trainingType === 'cardio' && r.trainingStatus === 2)
    
    case 'month_1':
      return checkMonthlyStreak(records, 30)
    
    case 'perfect_week':
      return checkPerfectWeek(records)
    
    default:
      return false
  }
}

// 检查连续打卡天数
function checkStreak(records, targetDays) {
  const streak = calculateStreak(records)
  return streak >= targetDays
}

// 检查一个月内的打卡天数
function checkMonthlyStreak(records, targetDays) {
  if (records.length < targetDays) return false
  
  const today = new Date()
  const oneMonthAgo = new Date(today)
  oneMonthAgo.setDate(today.getDate() - 30)
  
  const recentRecords = records.filter(r => {
    const recordDate = new Date(r.date)
    return recordDate >= oneMonthAgo && recordDate <= today
  })
  
  return recentRecords.length >= targetDays
}

// 检查是否完成完美一周
function checkPerfectWeek(records) {
  if (records.length < 7) return false
  
  // 获取最近7天的记录
  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date))
  const recentRecords = sortedRecords.slice(0, 7)
  
  // 检查这7天是否都有记录且状态不是"未做"
  if (recentRecords.length < 7) return false
  
  return recentRecords.every(r => r.trainingStatus > 0)
}
