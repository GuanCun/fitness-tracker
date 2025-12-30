// IndexedDB 数据管理
const DB_NAME = 'FitnessTrackerDB'
const DB_VERSION = 1
const STORE_RECORDS = 'checkInRecords'
const STORE_MILESTONES = 'milestones'

let db = null

// 初始化数据库
export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const db = event.target.result

      // 打卡记录表
      if (!db.objectStoreNames.contains(STORE_RECORDS)) {
        const recordStore = db.createObjectStore(STORE_RECORDS, { keyPath: 'date' })
        recordStore.createIndex('date', 'date', { unique: true })
      }

      // 里程碑表
      if (!db.objectStoreNames.contains(STORE_MILESTONES)) {
        const milestoneStore = db.createObjectStore(STORE_MILESTONES, { keyPath: 'id' })
        milestoneStore.createIndex('id', 'id', { unique: true })
      }
    }
  })
}

// 获取数据库实例
async function getDB() {
  if (!db) {
    await initDB()
  }
  return db
}

// 保存打卡记录
export async function saveCheckInRecord(record) {
  const database = await getDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_RECORDS], 'readwrite')
    const store = transaction.objectStore(STORE_RECORDS)
    const request = store.put(record)

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 获取指定日期的打卡记录
export async function getCheckInRecord(date) {
  const database = await getDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_RECORDS], 'readonly')
    const store = transaction.objectStore(STORE_RECORDS)
    const request = store.get(date)

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 获取所有打卡记录
export async function getAllCheckInRecords() {
  const database = await getDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_RECORDS], 'readonly')
    const store = transaction.objectStore(STORE_RECORDS)
    const request = store.getAll()

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 获取最近N天的记录
export async function getRecentRecords(days = 30) {
  const records = await getAllCheckInRecords()
  const sortedRecords = records.sort((a, b) => b.date.localeCompare(a.date))
  return sortedRecords.slice(0, days)
}

// 保存里程碑
export async function saveMilestone(milestone) {
  const database = await getDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_MILESTONES], 'readwrite')
    const store = transaction.objectStore(STORE_MILESTONES)
    const request = store.put(milestone)

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 获取所有里程碑
export async function getAllMilestones() {
  const database = await getDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_MILESTONES], 'readonly')
    const store = transaction.objectStore(STORE_MILESTONES)
    const request = store.getAll()

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 导出所有数据
export async function exportData() {
  const records = await getAllCheckInRecords()
  const milestones = await getAllMilestones()
  
  return {
    version: DB_VERSION,
    exportDate: new Date().toISOString(),
    records,
    milestones
  }
}

// 导入数据
export async function importData(data, mode = 'merge') {
  const database = await getDB()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_RECORDS, STORE_MILESTONES], 'readwrite')
    
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)

    const recordStore = transaction.objectStore(STORE_RECORDS)
    const milestoneStore = transaction.objectStore(STORE_MILESTONES)

    // 如果是覆盖模式，先清空数据
    if (mode === 'overwrite') {
      recordStore.clear()
      milestoneStore.clear()
    }

    // 导入打卡记录
    if (data.records && Array.isArray(data.records)) {
      data.records.forEach(record => {
        recordStore.put(record)
      })
    }

    // 导入里程碑
    if (data.milestones && Array.isArray(data.milestones)) {
      data.milestones.forEach(milestone => {
        milestoneStore.put(milestone)
      })
    }
  })
}

// 清空所有数据
export async function clearAllData() {
  const database = await getDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_RECORDS, STORE_MILESTONES], 'readwrite')
    
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)

    transaction.objectStore(STORE_RECORDS).clear()
    transaction.objectStore(STORE_MILESTONES).clear()
  })
}
