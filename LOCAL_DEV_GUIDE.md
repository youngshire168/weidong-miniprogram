# 微动文化小程序 - 本地开发调试指南

## 📋 一、准备工作

### 1.1 安装必需软件

#### 安装 Node.js
1. 访问官网：https://nodejs.org/
2. 下载 LTS（长期支持）版本（推荐 v18 或 v20）
3. 运行安装程序，一路点击"下一步"完成安装
4. **重启电脑**（很重要！）

验证安装是否成功：
```bash
# 打开命令行（CMD 或 PowerShell）
node --version
npm --version
```
如果显示版本号，说明安装成功！

#### 安装 MongoDB（可选，测试阶段）
1. 访问官网：https://www.mongodb.com/try/download/community
2. 下载 Windows 版本
3. 安装时选择"Complete"完整安装
4. 勾选"Install MongoDB Compass"（可视化管理工具，推荐）

验证安装：
```bash
mongod --version
```

---

## 🚀 二、启动本地开发服务

### 2.1 安装项目依赖

打开命令行，进入项目目录：
```bash
cd e:\weidong\server
npm install
```

等待依赖安装完成（首次安装可能需要几分钟）。

### 2.2 启动数据库

如果你安装了 MongoDB：
```bash
# 方式一：作为 Windows 服务启动（需要先安装服务）
# 打开服务管理器，找到 MongoDB 服务，点击启动

# 方式二：使用命令行启动
mongod --dbpath C:\data\db
```

**注意**：如果 `C:\data\db` 目录不存在，需要先创建。

### 2.3 启动服务器

在 `e:\weidong\server` 目录下：
```bash
node src/app.js
```

看到类似以下输出说明启动成功：
```
🚀 服务器运行在 http://127.0.0.1:3000
📱 局域网访问: http://192.168.x.x:3000
✅ MongoDB连接成功
```

---

## 📱 三、配置小程序调试

### 3.1 打开微信开发者工具
1. 打开微信开发者工具
2. 点击"导入项目"
3. 选择 `e:\weidong\miniprogram` 目录
4. AppID 可以使用测试号或你自己的 AppID

### 3.2 确认 API 配置

打开 `miniprogram/app.js`，确保使用本地开发地址：

```javascript
App({
  globalData: {
    // 确保这一行是启用的（没有被注释）
    API_BASE: 'http://127.0.0.1:3000/api',
    // ... 其他配置
  }
  // ...
})
```

### 3.3 开启调试配置（重要！）

在微信开发者工具中：
1. 点击右上角"详情"
2. 勾选 "不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
3. 这样小程序就能访问本地 HTTP 接口了

### 3.4 测试小程序

在微信开发者工具中预览，应该能看到：
- 首页能正常显示分类
- 点击分类能进入子业务列表
- 点击子业务能进入详情页

---

## 🛠️ 四、常见问题排查

### 问题 1：npm install 失败
**解决方法**：
```bash
# 尝试使用淘宝镜像
npm install --registry=https://registry.npmmirror.com
```

### 问题 2：MongoDB 连接失败
**解决方法**：
- 确保 MongoDB 服务正在运行
- 检查端口 27017 是否被占用

### 问题 3：服务器启动失败
**解决方法**：
- 检查端口 3000 是否被占用
- 查看错误信息，告诉我具体内容

### 问题 4：小程序无法请求数据
**解决方法**：
- 确保服务器正在运行
- 检查 API 地址配置是否正确
- 确认开发者工具中已勾选"不校验合法域名"

---

## 🔧 五、管理后台本地开发（可选）

如果你需要使用管理后台：

### 5.1 安装依赖
```bash
cd e:\weidong\admin
npm install
```

### 5.2 启动开发服务器
```bash
npm run serve
```

### 5.3 访问管理后台
浏览器打开：http://localhost:8080

---

## 📝 六、开发流程建议

1. **先启动数据库** → 确保 MongoDB 运行
2. **再启动服务器** → 运行 `node src/app.js`
3. **打开微信开发者工具** → 预览小程序
4. **开始调试开发** → 修改代码，实时预览

---

## 🎯 七、快速启动脚本（可选）

如果你想一键启动所有服务，可以创建以下脚本：

### Windows 启动脚本（start.bat）
```batch
@echo off
echo 正在启动微动文化开发环境...
echo.
echo 1. 启动数据库...
start "MongoDB" mongod --dbpath C:\data\db
timeout /t 3 /nobreak
echo.
echo 2. 启动服务器...
start "Server" cmd /k "cd /d e:\weidong\server && node src/app.js"
echo.
echo 3. 启动管理后台...
start "Admin" cmd /k "cd /d e:\weidong\admin && npm run serve"
echo.
echo 开发环境启动完成！
echo - 服务器地址: http://127.0.0.1:3000
echo - 管理后台: http://localhost:8080
echo.
pause
```

保存为 `start.bat`，双击即可启动！

---

## 📞 八、需要帮助？

如果遇到问题，告诉我：
1. 你正在执行哪一步？
2. 具体的错误信息是什么？
3. 你的操作系统是什么？

我会帮你解决！

---

**祝你开发顺利！🎉**
