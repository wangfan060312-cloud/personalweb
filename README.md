# 王帆个人网站

- [个人介绍](https://fan-wang.top/)
- [课程作业](https://work.fan-wang.top/)
- [摄影作品](https://photos.fan-wang.top/)
- [海大赶课](https://commute.fan-wang.top/) 由独立的 haida-commute 仓库和 Vercel 项目部署。

## 本地预览

使用 Node.js 22+ 运行 `npm start`，打开 http://127.0.0.1:4180。Vercel 用 `npm run build` 生成 `dist`，并根据访问域名显示对应的首页。推送 `main` 后由 Vercel 构建。

## 更新内容

个人介绍和课程项目写在 `build.mjs`。发布照片时，把选定的 WebP、JPG、PNG 或 AVIF 图片放入 `assets/photos/`，并在 `photos.json` 添加记录。文件名使用字母、数字、短横线或下划线。建议导出网页副本并清除不想公开的 EXIF 信息。

```json
[
  {
    "file": "harbor.webp",
    "title": "标题",
    "alt": "用一句话描述画面",
    "caption": "地点或拍摄说明"
  }
]
```

线路图根据海大赶课项目已公开的通勤示意线绘制，底层路网数据来自 OpenStreetMap。
