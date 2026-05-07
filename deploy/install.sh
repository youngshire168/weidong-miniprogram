#!/bin/bash
# ==========================================
# 微动文化 - 一键部署脚本
# 适用于腾讯云轻量应用服务器 (Ubuntu/CentOS)
# ==========================================

set -e

echo "========================================"
echo "  微动文化 - 一键部署脚本"
echo "========================================"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检测操作系统
detect_os() {
    if [ -f /etc/redhat-release ]; then
        OS="centos"
    elif [ -f /etc/debian_version ]; then
        OS="debian"
    else
        echo -e "${RED}不支持的操作系统${NC}"
        exit 1
    fi
    echo -e "${GREEN}检测到操作系统: ${OS}${NC}"
}

# 安装 Node.js 18.x
install_nodejs() {
    echo -e "${YELLOW}安装 Node.js...${NC}"
    if [ "$OS" = "centos" ]; then
        curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
        yum install -y nodejs
    else
        curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
        apt-get install -y nodejs
    fi
    node -v
    npm -v
}

# 安装 PM2
install_pm2() {
    echo -e "${YELLOW}安装 PM2...${NC}"
    npm install -g pm2
}

# 安装 Nginx
install_nginx() {
    echo -e "${YELLOW}安装 Nginx...${NC}"
    if [ "$OS" = "centos" ]; then
        yum install -y nginx
    else
        apt-get update && apt-get install -y nginx
    fi
    nginx -v
}

# 安装 MongoDB
install_mongodb() {
    echo -e "${YELLOW}安装 MongoDB...${NC}"
    if [ "$OS" = "centos" ]; then
        cat > /etc/yum.repos.d/mongodb.repo << EOF
[mongodb-org]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/\$releasever/mongodb-org/4.4/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-4.4.asc
EOF
        yum install -y mongodb-org
        systemctl start mongod
        systemctl enable mongod
    else
        apt-get install -y gnupg curl
        curl -fsSL https://www.mongodb.org/static/pgp/server-4.4.asc | apt-key add -
        echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/4.4 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-4.4.list
        apt-get update
        apt-get install -y mongodb-org
        systemctl start mongod
        systemctl enable mongod
    fi
}

# 配置防火墙
config_firewall() {
    echo -e "${YELLOW}配置防火墙...${NC}"
    if [ "$OS" = "centos" ]; then
        firewall-cmd --permanent --add-port=80/tcp
        firewall-cmd --permanent --add-port=443/tcp
        firewall-cmd --permanent --add-port=3000/tcp
        firewall-cmd --reload
    else
        ufw allow 80/tcp
        ufw allow 443/tcp
        ufw allow 3000/tcp
    fi
}

# 配置 Nginx
config_nginx() {
    echo -e "${YELLOW}配置 Nginx...${NC}"
    cat > /etc/nginx/conf.d/weidong.conf << EOF
server {
    listen 80;
    server_name _;
    
    # 后台管理前端
    location / {
        root /var/www/weidong/admin;
        try_files \$uri \$uri/ /index.html;
    }
    
    # 后端API代理
    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
    
    # 上传文件代理
    location /uploads {
        alias /opt/weidong/uploads;
    }
}
EOF
    nginx -t && systemctl restart nginx
}

# 部署后端服务
deploy_backend() {
    echo -e "${YELLOW}部署后端服务...${NC}"
    
    # 创建目录
    mkdir -p /opt/weidong
    cd /opt/weidong
    
    # 复制代码（需要先上传代码包）
    # cp -r /path/to/server /opt/weidong/
    
    cd /opt/weidong/server
    npm install --production
    
    # 配置环境变量
    cat > /opt/weidong/server/.env << EOF
PORT=3000
MONGODB_URI=mongodb://localhost:27017/weidong-tech
JWT_SECRET=your-secret-key-change-in-production
EOF
    
    # 启动服务
    pm2 start /opt/weidong/server/src/app.js --name weidong-api
    pm2 save
    pm2 startup
}

# 部署管理后台
deploy_admin() {
    echo -e "${YELLOW}部署管理后台...${NC}"
    
    # 创建目录
    mkdir -p /var/www/weidong/admin
    
    # 构建前端（需要先上传代码包）
    # cd /path/to/admin && npm install && npm run build
    # cp -r dist/* /var/www/weidong/admin/
    
    echo -e "${YELLOW}请确保已构建管理后台并复制到 /var/www/weidong/admin/${NC}"
}

# 主流程
main() {
    detect_os
    
    echo -e "${GREEN}开始安装依赖...${NC}"
    install_nodejs
    install_pm2
    install_nginx
    # install_mongodb  # 如果使用本地MongoDB，取消注释
    
    config_firewall
    config_nginx
    deploy_backend
    deploy_admin
    
    echo ""
    echo "========================================"
    echo -e "${GREEN}  部署完成！${NC}"
    echo "========================================"
    echo ""
    echo "请完成以下步骤："
    echo "1. 将后端代码复制到 /opt/weidong/server"
    echo "2. 将前端代码构建后复制到 /var/www/weidong/admin"
    echo "3. 如使用远程MongoDB，修改 .env 中的 MONGODB_URI"
    echo "4. 访问 http://你的服务器IP 查看小程序后台"
    echo ""
    echo "后台默认账号: admin / admin123"
    echo ""
}

main
