# 部署指南

## 部署到 Vercel（推荐）

### 准备工作

1. 将项目推送到 GitHub、GitLab 或 Bitbucket
2. 注册 [Vercel](https://vercel.com) 账号

### 部署步骤

#### 方法 1：通过 Vercel Dashboard（最简单）

1. 登录 Vercel
2. 点击 "Add New Project"
3. 导入你的 Git 仓库
4. Vercel 会自动检测到这是一个 Vite 项目
5. 确认配置：
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
6. 点击 "Deploy"
7. 等待部署完成，获得部署 URL

#### 方法 2：通过 Vercel CLI

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 首次部署（测试）
vercel

# 生产环境部署
vercel --prod
```

### 自定义域名

1. 在 Vercel Dashboard 进入项目设置
2. 点击 "Domains"
3. 添加你的域名
4. 按提示配置 DNS 记录

## 部署到 Netlify

### 步骤

1. 登录 [Netlify](https://netlify.com)
2. 点击 "Add new site" → "Import an existing project"
3. 选择你的 Git 仓库
4. 配置构建设置：
   - Build command: `npm run build`
   - Publish directory: `dist`
5. 点击 "Deploy site"

## 部署到 GitHub Pages

### 1. 修改 vite.config.js

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/fitness-tracker/', // 替换为你的仓库名
  server: {
    port: 3000
  }
})
```

### 2. 创建部署脚本

创建 `deploy.sh`:

```bash
#!/usr/bin/env sh

set -e

npm run build

cd dist

git init
git add -A
git commit -m 'deploy'

git push -f git@github.com:yourusername/fitness-tracker.git main:gh-pages

cd -
```

### 3. 执行部署

```bash
chmod +x deploy.sh
./deploy.sh
```

### 4. 配置 GitHub Pages

1. 进入仓库 Settings
2. 找到 Pages 设置
3. Source 选择 `gh-pages` 分支
4. 保存

## 部署到自己的服务器

### 1. 构建项目

```bash
npm run build
```

### 2. 上传 dist 目录

使用 SCP 或 FTP 将 `dist` 目录上传到服务器。

### 3. 配置 Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 4. 重启 Nginx

```bash
sudo systemctl restart nginx
```

## 环境变量

本项目不需要环境变量，所有配置都在代码中。

## 注意事项

1. **路由模式**：项目使用 HTML5 History 模式，需要服务器支持 SPA 路由重写
2. **数据存储**：使用 IndexedDB，完全在客户端，无需数据库
3. **HTTPS**：建议使用 HTTPS，Vercel 和 Netlify 默认提供
4. **浏览器兼容性**：需要支持 IndexedDB 的现代浏览器

## 常见问题

### Q: 刷新页面出现 404
A: 需要配置服务器将所有路由指向 `index.html`。Vercel 的 `vercel.json` 已配置好。

### Q: 如何更新部署
A: 推送代码到 Git 仓库，Vercel/Netlify 会自动重新部署。

### Q: 如何回滚版本
A: 在 Vercel/Netlify Dashboard 中可以选择历史部署版本进行回滚。
