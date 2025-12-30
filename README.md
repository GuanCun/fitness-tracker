# 健身进度应用 MVP

一个低焦虑、可持续的个人健身进度 Web 应用。

## 特性

- ✅ 每日打卡（力量 / 有氧 / 生活习惯）
- ✅ 训练节律推荐
- ✅ 里程碑成就系统
- ✅ 本地数据存储（IndexedDB）
- ✅ 数据导入导出
- ✅ 微信小程序风格 UI

## 技术栈

- Vue 3
- Vue Router
- IndexedDB
- Vite

## 开始使用

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 部署到 Vercel

1. 在 Vercel 导入项目
2. 构建命令：`npm run build`
3. 输出目录：`dist`

## 设计原则

- **低焦虑**：不出现"失败""未达标"等负面词汇
- **最小决策**：今日推荐优先
- **行为导向**：记录"有没有做"，而不是"做得多好"
- **Local First**：所有数据本地存储
