# Electron-SimpleWebRTC Frontend

基于 Electron + React + SimpleWebRTC 的跨平台视频通话前端应用

## 功能特性

- 🎥 实时视频通话
- 🔊 音频通话
- 🖥️ 屏幕共享
- 👥 多人房间
- 🔐 用户认证
- 🛡️ 管理员功能
- 📱 响应式设计
- 🖥️ 跨平台桌面应用

## 技术栈

- **Electron** - 跨平台桌面应用框架
- **React 18** - 用户界面库
- **Ant Design** - UI 组件库
- **SimpleWebRTC** - WebRTC 封装库
- **Socket.IO Client** - 实时通信
- **Axios** - HTTP 客户端
- **CRACO** - Create React App 配置覆盖

## 快速开始

### 前置要求

- Node.js 16+
- npm 或 yarn
- 后端服务器运行在 http://localhost:3001

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
# 启动前端开发服务器
npm start

# 启动 Electron 应用
npm run electron-dev
```

### 构建生产版本

```bash
# 构建前端
npm run build

# 打包 Electron 应用
npm run dist
```

## 默认账号

### 管理员账号
- 用户名: `admin`
- 密码: `admin123`

### 普通用户账号
- 用户名: `user1` / 密码: `user123`
- 用户名: `user2` / 密码: `user123`

## 使用说明

### 普通用户
1. 使用普通用户账号登录
2. 自动进入默认房间或指定房间
3. 可以进行视频通话、屏幕共享
4. 查看房间内在线用户列表

### 管理员
1. 使用管理员账号登录
2. 进入管理员面板
3. 查看所有房间统计信息
4. 管理在线用户
5. 强制关闭房间
6. 也可以加入房间进行通话

## 项目结构

```
Electron-SimpleWebRTC/
├── public/                 # 静态资源
│   ├── electron.js        # Electron 主进程
│   └── index.html         # HTML 模板
├── src/                   # React 源码
│   ├── components/        # React 组件
│   │   ├── Login.js       # 登录组件
│   │   ├── Room.js        # 房间组件
│   │   ├── AdminPanel.js  # 管理员面板
│   │   └── ProtectedRoute.js # 路由保护
│   ├── contexts/          # React Context
│   │   ├── AuthContext.js # 认证上下文
│   │   └── SocketContext.js # Socket 上下文
│   ├── App.js            # 主应用组件
│   ├── index.js          # 应用入口
│   └── index.css         # 全局样式
├── server/               # 后端服务器
│   ├── index.js          # 服务器主文件
│   └── package.json      # 后端依赖
└── package.json          # 前端依赖和脚本
```

## API 接口

### 认证接口
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 房间接口
- `GET /api/rooms` - 获取房间列表（管理员）

### WebSocket 事件
- `join-room` - 加入房间
- `leave-room` - 离开房间
- `get-rooms` - 获取房间列表
- `close-room` - 关闭房间（管理员）
- `send-message` - 发送消息

## 开发说明

### 环境要求
- Node.js 16+
- npm 或 yarn

### 开发模式
- 前端开发服务器: http://localhost:3000
- 后端API服务器: http://localhost:3001
- WebSocket服务器: ws://localhost:3001

### 注意事项
1. 确保摄像头和麦克风权限已授权
2. 使用 HTTPS 或 localhost 以确保 WebRTC 正常工作
3. 防火墙可能需要允许应用访问网络

## 许可证

MIT License
