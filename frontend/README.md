# 相遇地点推荐 - 前端

基于 React + TypeScript + Vite 构建的语音交互前端应用。

## 功能特性

- 🎤 麦克风录音功能
- 📤 音频文件上传到后端
- 🔊 播放后端返回的语音推荐结果
- 💅 现代化 UI 设计

## 技术栈

- React 18
- TypeScript
- Vite 5
- CSS3 动画

## 开发说明

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:5177 启动

### 构建生产版本

```bash
npm run build
```

## API 接口

前端通过代理将 `/api` 请求转发到后端服务器 `http://localhost:8013`

### POST /api/process-audio

上传音频文件并获取处理结果

**请求:**
- Content-Type: multipart/form-data
- Body: audio 文件 (webm 格式)

**响应:**
- Content-Type: audio/*
- Body: 合成的语音文件

## 浏览器兼容性

需要支持以下 API 的现代浏览器:
- MediaRecorder API
- getUserMedia API
- Fetch API
- FormData API
