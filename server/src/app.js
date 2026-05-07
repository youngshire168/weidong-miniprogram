/**
 * 微动文化 - 后端服务入口
 * src/app.js
 */

const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（上传的图片）
app.use('/uploads', express.static('uploads'));

// 路由
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/upload');
const themeRoutes = require('./routes/themes');
const visitRoutes = require('./routes/visit');

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/themes', themeRoutes);
app.use('/api/visit', visitRoutes);

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({
    code: 500,
    message: err.message || '服务器内部错误'
  });
});

// MongoDB连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/weidong-tech';
const MONGODB_OPTIONS = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
};

// 启动HTTP服务器 - 监听所有网络接口
const httpServer = http.createServer(app).listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 服务器运行在 http://127.0.0.1:${PORT}`);
  console.log(`📱 局域网访问: http://192.168.1.181:${PORT}`);
});

httpServer.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ 端口 ${PORT} 被占用`);
    process.exit(1);
  }
  console.error('❌ HTTP服务器错误:', err.message);
});

// MongoDB连接（不阻塞服务器启动）
mongoose.connect(MONGODB_URI, MONGODB_OPTIONS)
  .then(() => {
    console.log('✅ MongoDB连接成功');
    initDefaultData();
  })
  .catch(err => {
    console.error('❌ MongoDB连接失败:', err.message);
    console.log('⚡ 服务器将以默认数据模式运行');
    initDefaultData().catch(e => console.error('初始化数据失败:', e.message));
  });

// 防止未处理的mongoose错误导致崩溃
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB错误:', err.message);
});

// 初始化默认数据
async function initDefaultData() {
  try {
    const Category = require('./models/Category');
    const Contact = require('./models/Contact');
    const Theme = require('./models/Theme');
    
    // 检查是否已有数据
    const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    console.log('📦 初始化默认分类数据...');
    await Category.create(defaultCategories);
  }
  
  const contactCount = await Contact.countDocuments();
  if (contactCount === 0) {
    console.log('📦 初始化默认联系方式...');
    await Contact.create(defaultContact);
  }
  
  // 初始化主题
  const themeCount = await Theme.countDocuments();
  if (themeCount === 0) {
    console.log('🎨 初始化预设主题...');
    const themeRoutes = require('./routes/themes');
    const PRESET_THEMES = [
      {
        code: 'guochao',
        name: '国潮风',
        description: '传统国潮风格，朱砂红配琉璃金，彰显中国文化底蕴',
        icon: '🏮',
        isDefault: true,
        colors: {
          primary: '#C9393B',
          primaryLight: '#E85A5C',
          primaryDark: '#A32D2E',
          accent: '#D4A84B',
          accentLight: '#E8C06A',
          background: '#FAFAF8',
          backgroundGradient: 'linear-gradient(180deg, #FAFAF8 0%, #FFF9F0 100%)',
          cardBackground: '#FFFFFF',
          textPrimary: '#1A1A1A',
          textSecondary: '#2C3E50',
          textMuted: '#666666',
          border: '#E8E8E8',
          borderGold: '#E8D5A3',
          shadow: 'rgba(0, 0, 0, 0.06)'
        },
        gradients: [
          'linear-gradient(135deg, #C9393B, #E85A5C)',
          'linear-gradient(135deg, #D4A84B, #E8C06A)',
          'linear-gradient(135deg, #3D8B7A, #5AA896)',
          'linear-gradient(135deg, #2C3E50, #4A6580)',
          'linear-gradient(135deg, #8B5A2B, #A67039)',
          'linear-gradient(135deg, #6B4C8A, #8A6BA8)'
        ],
        sort: 1
      },
      {
        code: 'business',
        name: '商务蓝',
        description: '专业商务风格，深蓝配金色，适合正式场合',
        icon: '💼',
        colors: {
          primary: '#1A365D',
          primaryLight: '#2C5282',
          primaryDark: '#0D1B2A',
          accent: '#D4AF37',
          accentLight: '#F0D060',
          background: '#F7FAFC',
          backgroundGradient: 'linear-gradient(180deg, #F7FAFC 0%, #EDF2F7 100%)',
          cardBackground: '#FFFFFF',
          textPrimary: '#1A202C',
          textSecondary: '#2D3748',
          textMuted: '#718096',
          border: '#E2E8F0',
          borderGold: '#D4AF37',
          shadow: 'rgba(0, 0, 0, 0.08)'
        },
        gradients: [
          'linear-gradient(135deg, #1A365D, #2C5282)',
          'linear-gradient(135deg, #D4AF37, #F0D060)',
          'linear-gradient(135deg, #2B6CB0, #4299E1)',
          'linear-gradient(135deg, #234E70, #3182CE)',
          'linear-gradient(135deg, #1A365D, #D4AF37)',
          'linear-gradient(135deg, #2D3748, #4A5568)'
        ],
        sort: 2
      },
      {
        code: 'fresh',
        name: '清新绿',
        description: '清新自然风格，翠绿配白色，清新舒适',
        icon: '🌿',
        colors: {
          primary: '#38A169',
          primaryLight: '#48BB78',
          primaryDark: '#276749',
          accent: '#D69E2E',
          accentLight: '#ECC94B',
          background: '#F0FFF4',
          backgroundGradient: 'linear-gradient(180deg, #F0FFF4 0%, #C6F6D5 100%)',
          cardBackground: '#FFFFFF',
          textPrimary: '#1A202C',
          textSecondary: '#2D3748',
          textMuted: '#718096',
          border: '#C6F6D5',
          borderGold: '#D69E2E',
          shadow: 'rgba(56, 161, 105, 0.1)'
        },
        gradients: [
          'linear-gradient(135deg, #38A169, #48BB78)',
          'linear-gradient(135deg, #D69E2E, #ECC94B)',
          'linear-gradient(135deg, #319795, #4FD1C5)',
          'linear-gradient(135deg, #2F855A, #38A169)',
          'linear-gradient(135deg, #276749, #38A169)',
          'linear-gradient(135deg, #234E52, #38A169)'
        ],
        sort: 3
      },
      {
        code: 'energy',
        name: '活力橙',
        description: '活力时尚风格，橙色配深灰，充满活力',
        icon: '🔥',
        colors: {
          primary: '#DD6B20',
          primaryLight: '#ED8936',
          primaryDark: '#C05621',
          accent: '#805AD5',
          accentLight: '#B794F4',
          background: '#FFFAF0',
          backgroundGradient: 'linear-gradient(180deg, #FFFAF0 0%, #FEEBC8 100%)',
          cardBackground: '#FFFFFF',
          textPrimary: '#1A202C',
          textSecondary: '#2D3748',
          textMuted: '#718096',
          border: '#FEEBC8',
          borderGold: '#DD6B20',
          shadow: 'rgba(221, 107, 32, 0.12)'
        },
        gradients: [
          'linear-gradient(135deg, #DD6B20, #ED8936)',
          'linear-gradient(135deg, #805AD5, #B794F4)',
          'linear-gradient(135deg, #C05621, #DD6B20)',
          'linear-gradient(135deg, #DD6B20, #38B2AC)',
          'linear-gradient(135deg, #2D3748, #DD6B20)',
          'linear-gradient(135deg, #ED8936, #F6AD55)'
        ],
        sort: 4
      }
    ];
    for (const themeData of PRESET_THEMES) {
      await Theme.findOneAndUpdate(
        { code: themeData.code },
        themeData,
        { upsert: true, new: true }
      );
    }
    console.log('✅ 4个预设主题初始化完成');
  }
  } catch (err) {
    console.error('初始化数据失败:', err.message);
  }
}

// 默认分类数据
const defaultCategories = [
  {
    name: '启动道具',
    description: '启动仪式专用道具',
    order: 1,
    bgColor: 'linear-gradient(135deg, #C9393B, #E85A5C)',
    children: [
      { name: '能量启动柱', description: '高端大气启动道具' },
      { name: '金钥匙启动', description: '尊贵典雅启动道具' },
      { name: '推杆启动', description: '震撼视觉启动道具' }
    ]
  },
  {
    name: '揭幕仪式',
    description: '揭幕庆典专用道具',
    order: 2,
    bgColor: 'linear-gradient(135deg, #D4A84B, #E8C06A)',
    children: [
      { name: '红绸揭幕', description: '传统喜庆揭幕道具' },
      { name: '水晶球揭幕', description: '现代科技揭幕道具' },
      { name: '推拉式揭幕', description: '简约大方揭幕道具' }
    ]
  },
  {
    name: '舞台特效',
    description: '舞台视觉特效',
    order: 3,
    bgColor: 'linear-gradient(135deg, #3D8B7A, #5AA896)',
    children: [
      { name: '干冰烟雾机', description: '营造梦幻舞台效果' },
      { name: '舞台灯光', description: '专业舞台灯光设备' },
      { name: '彩烟特效', description: '五彩斑斓视觉盛宴' }
    ]
  },
  {
    name: '创意互动',
    description: '创意互动装置',
    order: 4,
    bgColor: 'linear-gradient(135deg, #2C3E50, #4A6580)',
    children: [
      { name: '电子签到', description: '智能签到系统' },
      { name: '互动大屏', description: '实时互动大屏' },
      { name: '微信抽奖', description: '微信抽奖互动' }
    ]
  },
  {
    name: '庆典物料',
    description: '庆典活动物料',
    order: 5,
    bgColor: 'linear-gradient(135deg, #8B5A2B, #A67039)',
    children: [
      { name: '充气拱门', description: '庆典充气拱门' },
      { name: '空飘气球', description: '空飘气球装饰' },
      { name: '横幅标语', description: '定制横幅标语' }
    ]
  },
  {
    name: '更多服务',
    description: '更多精彩服务',
    order: 6,
    bgColor: 'linear-gradient(135deg, #6B4C8A, #8A6BA8)',
    children: [
      { name: '定制服务', description: '个性化定制服务' },
      { name: '活动策划', description: '专业活动策划' },
      { name: '现场执行', description: '现场执行团队' }
    ]
  }
];

// 默认联系方式
const defaultContact = {
  phone: '400-888-8888',
  wechat: 'weidong888',
  email: 'info@weidong.com',
  address: '深圳市南山区科技园',
  businessHours: '周一至周日 9:00-18:00'
};

module.exports = app;
