# 图标生成说明

由于无法在命令行直接生成图标，请使用以下方法之一：

## 方法1：在线工具生成（推荐）

1. 访问 https://favicon.io/favicon-generator/
2. 设置参数：
   - Text: 💪 或 "健身"
   - Background: #07c160
   - Font Family: Noto Sans
   - Font Size: 80
3. 点击 Download
4. 解压后将 192x192 和 512x512 的图标重命名为 icon-192.png 和 icon-512.png
5. 放到 public 目录

## 方法2：使用图片编辑器

创建两个正方形图片：
- icon-192.png (192x192像素)
- icon-512.png (512x512像素)

背景色：#07c160 (绿色)
内容：💪 表情符号或"健身"文字

## 方法3：临时使用占位图

暂时可以复制 vite.svg 作为占位：
```bash
cp vite.svg icon-192.png
cp vite.svg icon-512.png
```

应用仍可正常运行，只是图标不美观。

## 验证

图标创建后，重新构建项目：
```bash
npm run build
npm run preview
```

打开 Chrome DevTools → Application → Manifest 查看图标是否正确加载。
