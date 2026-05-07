/**
 * 微动文化 - 管理后台静态文件服务器
 * 直接提供已构建的 dist 目录
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = 8080;

// 静态文件服务
app.use(express.static(path.join(__dirname, 'dist')));

// 代理 API 请求到后端
const { createProxyMiddleware } = require('http-proxy-middleware');
app.use('/api', createProxyMiddleware({
  target: 'http://127.0.0.1:3000',
  changeOrigin: true
}));

app.use('/uploads', createProxyMiddleware({
  target: 'http://127.0.0.1:3000',
  changeOrigin: true
}));

// SPA 路由支持：所有路由回退到 index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 管理后台运行在 http://localhost:${PORT}`);
  console.log(`📱 后台访问: http://localhost:${PORT}`);
  console.log(`🔗 后端API:  http://localhost:3000/api`);
  console.log('');
  console.log('🔐 登录账号:');
  console.log('   用户名: admin');
  console.log('   密码:   admin123');
});
