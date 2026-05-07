# 微动文化 - 互动道具小程序

## 项目简介
企业展示型小程序，用于展示互动道具业务及案例，包含小程序端和管理后台。

## 技术栈
- **小程序端**：微信小程序原生开发
- **管理后台**：Vue3 + Element Plus
- **后端服务**：Node.js + Express
- **数据库**：MongoDB
- **对象存储**：腾讯云COS

## 项目结构
```
weidong-tech/
├── miniprogram/          # 微信小程序端
├── admin/                # 管理后台
├── server/               # 后端服务
└── docs/                 # 文档
```

## 快速开始

### 后端服务
```bash
cd server
npm install
npm run dev
```

### 管理后台
```bash
cd admin
npm install
npm run serve
```

## 环境变量
详见各模块 .env.example 文件

## 部署
```bash
cd deploy
bash install.sh
```
