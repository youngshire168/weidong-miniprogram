# 微动文化小程序 - 腾讯云部署指南

## 📋 部署前准备

### 1. 准备服务器信息
- 服务器公网 IP 地址：___________（在腾讯云控制台查看）
- 服务器登录账号：通常是 `root`
- 服务器登录密码或密钥

### 2. 准备域名信息（备案完成后）
- 已备案的域名：___________
- SSL 证书（可选，建议配置 HTTPS）

---

## 🚀 第一步：连接服务器

使用 SSH 工具连接到你的腾讯云服务器：

```bash
# 使用密码登录（替换为你的服务器IP）
ssh root@你的服务器公网IP

# 输入密码后登录成功
```

---

## 🚀 第二步：上传项目文件

### 方式一：使用 scp 命令（推荐）
在本地电脑的命令行中执行：

```bash
# 上传整个项目到服务器
scp -r e:\weidong root@你的服务器公网IP:/root/
```

### 方式二：使用 FTP 工具
推荐使用 FileZilla 或 WinSCP 等 FTP 工具上传文件。

---

## 🚀 第三步：安装依赖并启动服务

### 3.1 进入项目目录

```bash
cd /root/weidong/server
```

### 3.2 安装依赖

```bash
npm install
```

### 3.3 修改配置文件

修改 `.env` 文件，确保配置正确：

```bash
# 查看当前配置
cat .env

# 如果需要修改，使用编辑器
nano .env
```

确保内容如下：
```
MONGODB_URI=mongodb://localhost:27017/weidong-tech
PORT=3000
JWT_SECRET=weidong-tech-2024-secret-key
MAX_FILE_SIZE=52428800
```

### 3.4 启动服务器

```bash
# 方式一：直接启动（测试用）
node src/app.js

# 方式二：使用后台运行（生产环境推荐）
npm install -g pm2
pm2 start src/app.js --name weidong-server

# 查看运行状态
pm2 status
```

### 3.5 测试服务器

在浏览器中访问：
```
http://你的服务器公网IP:3000/api/categories
```

如果返回类似以下内容，说明服务器启动成功：
```json
{"code":200,"data":[...],"message":"success"}
```

---

## 🚀 第四步：配置小程序

### 4.1 修改小程序 API 地址

打开 `miniprogram/app.js` 文件，修改 API 地址：

```javascript
// 将下面这行取消注释，并替换为你的服务器IP
API_BASE: 'http://你的服务器公网IP:3000/api',
```

### 4.2 在微信开发者工具中测试

1. 打开微信开发者工具
2. 导入 `miniprogram` 目录
3. 预览测试，确保数据能正常加载

---

## 🚀 第五步：配置域名（备案完成后）

### 5.1 配置域名解析

在域名管理后台添加 A 记录：
- 记录类型：A
- 主机记录：`api` 或 `www`
- 记录值：你的服务器公网 IP

### 5.2 修改小程序配置

将 API 地址改为域名：

```javascript
API_BASE: 'https://api.你的域名.com/api',
```

### 5.3 配置 HTTPS（推荐）

1. 在腾讯云申请免费 SSL 证书
2. 配置 Nginx 反向代理

---

## 🛡️ 安全配置

### 1. 开放防火墙端口

在腾讯云控制台配置安全组：
- 开放端口：`3000`（应用端口）
- 开放端口：`22`（SSH端口，仅允许你的IP访问）

### 2. 修改默认密码

```bash
passwd root
```

### 3. 禁用密码登录（可选）

配置 SSH 密钥登录，禁用密码登录。

---

## 📝 常用命令

```bash
# 查看服务器状态
pm2 status

# 重启服务器
pm2 restart weidong-server

# 查看日志
pm2 logs weidong-server

# 停止服务器
pm2 stop weidong-server
```

---

## ❓ 常见问题

### Q1: 服务器启动失败？
- 检查端口是否被占用：`netstat -tlnp | grep 3000`
- 检查 MongoDB 是否启动：`systemctl status mongod`

### Q2: 小程序无法访问服务器？
- 检查服务器防火墙是否开放 3000 端口
- 检查服务器安全组配置
- 确保使用 HTTP（HTTPS 需要 SSL 证书）

### Q3: 数据无法加载？
- 检查 API 地址是否正确
- 在浏览器中直接访问 API 地址测试
- 检查服务器日志：`pm2 logs weidong-server`

---

## 📞 联系支持

如果遇到问题，可以：
1. 在腾讯云控制台查看服务器状态
2. 检查安全组和防火墙配置
3. 查看服务器日志

---

**祝你部署成功！🎉**