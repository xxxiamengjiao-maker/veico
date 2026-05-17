# 相遇地点推荐系统

一个基于语音识别和地图服务的智能相遇地点推荐应用。

## 功能特点

- 🎤 语音输入识别
- 📍 智能地址提取
- 🗺️ 高德地图 MCP 集成
- 🍽️ 餐厅推荐
- 📏 距离计算

## 技术栈

### 前端
- React 18
- TypeScript
- Vite
- CSS3

### 后端
- Python 3.11
- FastAPI
- 百炼 ASR（语音识别）
- Deepseek API（地址提取）
- 高德地图 MCP

## 在线演示

访问：https://xxxiamengjiao-maker.github.io/veico/

## 本地开发

### 前端

```bash
cd frontend
npm install
npm run dev
```

### 后端

```bash
cd backend
pip install -r requirements.txt
python main.py
```

## 配置

在 `backend/.env` 文件中配置以下 API Keys：

```env
DASHSCOPE_API_KEY=your_key_here
DEEPSEEK_API_KEY=your_key_here
AMAP_API_KEY=your_key_here
```

## License

MIT
