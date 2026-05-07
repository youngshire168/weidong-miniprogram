/**
 * 微动文化 - 互动道具小程序
 * app.js
 */

// 国潮配色常量
const CHINA_STYLE_COLORS = {
  vermilionRed: '#C9393B',    // 朱砂红 - 主色
  glazedGold: '#D4A84B',      // 琉璃金 - 辅助色
  inkWhite: '#FAFAF8',        // 墨白 - 背景色
  deepInk: '#1A1A1A',         // 深墨 - 正文
  TibetanBlue: '#2C3E50',     // 藏蓝 - 次级文字
  cyanGreen: '#3D8B7A',       // 青绿 - 图标
  lightGray: '#F5F5F3',       // 浅灰 - 卡片背景
  borderGold: '#E8D5A3'       // 边框金
};

// 根据环境自动切换 API 地址
// - 开发工具模拟器：使用 127.0.0.1
// - 真机调试：使用局域网 IP
// - 服务器部署：使用服务器公网IP或域名
const __DEV_API__ = 'http://127.0.0.1:3000/api';       // 模拟器/本地调试
const __LAN_API__ = 'http://192.168.1.181:3000/api';    // 真机调试（局域网）- 当前电脑IP
const __SERVER_API__ = 'http://你的服务器公网IP:3000/api'; // 服务器公网IP（将"你的服务器公网IP"替换为实际IP）
const __PROD_API__ = 'https://your-domain.com/api';     // 生产环境域名（备案完成后使用）

App({
  globalData: {
    // 当前使用的API地址，请根据实际情况选择
    // API_BASE: __DEV_API__,       // 模拟器用（电脑上预览）
    API_BASE: __LAN_API__,      // 真机调试用（手机测试）- 当前使用
    // API_BASE: __SERVER_API__,   // 服务器测试时取消注释（替换IP后）
    // API_BASE: __PROD_API__,     // 生产环境时取消注释（备案完成后）
    colors: CHINA_STYLE_COLORS,
    // 当前激活的主题
    currentTheme: null,
    // 分类数据缓存
    categories: [],
    // 联系方式缓存
    contact: null
  },

  onLaunch() {
    // 初始化加载数据
    this.loadTheme();      // 加载主题
    this.loadCategories(); // 加载分类
    this.loadContact();    // 加载联系方式
  },

  // 加载激活的主题
  async loadTheme() {
    try {
      const res = await wx.request({
        url: `${this.globalData.API_BASE}/themes/active`,
        method: 'GET',
        timeout: 30000
      });
      if (res && res.data && res.data.code === 200 && res.data.data) {
        this.globalData.currentTheme = res.data.data;
        // 更新全局颜色配置
        if (res.data.data.colors) {
          this.globalData.colors = res.data.data.colors;
        }
      }
    } catch (e) {
      console.log('加载主题失败，使用默认配置', e);
    }
  },

  // 加载分类数据
  async loadCategories() {
    try {
      const res = await wx.request({
        url: `${this.globalData.API_BASE}/categories`,
        method: 'GET',
        timeout: 30000
      });
      if (res && res.data && res.data.code === 200) {
        this.globalData.categories = res.data.data;
      }
    } catch (e) {
      console.log('加载分类失败，使用默认数据', e);
      // 使用默认数据
      this.globalData.categories = this.getDefaultCategories();
    }
  },

  // 加载联系方式
  async loadContact() {
    try {
      const res = await wx.request({
        url: `${this.globalData.API_BASE}/contact`,
        method: 'GET',
        timeout: 30000
      });
      if (res && res.data && res.data.code === 200) {
        this.globalData.contact = res.data.data;
      }
    } catch (e) {
      console.log('加载联系方式失败', e);
      this.globalData.contact = this.getDefaultContact();
    }
  },

  // 默认分类数据 - 使用emoji图标，不占用包体积
  getDefaultCategories() {
    return [
      {
        _id: '1',
        name: '启动道具',
        icon: '🎯',
        description: '启动仪式专用道具',
        children: [
          { _id: '1-1', name: '能量启动柱', icon: '⚡' },
          { _id: '1-2', name: '金钥匙启动', icon: '🔑' },
          { _id: '1-3', name: '推杆启动', icon: '🚀' }
        ]
      },
      {
        _id: '2',
        name: '揭幕仪式',
        icon: '🎭',
        description: '揭幕庆典专用道具',
        children: [
          { _id: '2-1', name: '红绸揭幕', icon: '🎗️' },
          { _id: '2-2', name: '水晶球揭幕', icon: '🔮' },
          { _id: '2-3', name: '推拉式揭幕', icon: '🎬' }
        ]
      },
      {
        _id: '3',
        name: '舞台特效',
        icon: '✨',
        description: '舞台视觉特效',
        children: [
          { _id: '3-1', name: '干冰烟雾机', icon: '💨' },
          { _id: '3-2', name: '舞台灯光', icon: '💡' },
          { _id: '3-3', name: '彩烟特效', icon: '🎆' }
        ]
      },
      {
        _id: '4',
        name: '创意互动',
        icon: '🎮',
        description: '创意互动装置',
        children: [
          { _id: '4-1', name: '电子签到', icon: '✍️' },
          { _id: '4-2', name: '互动大屏', icon: '🖥️' },
          { _id: '4-3', name: '微信抽奖', icon: '🎰' }
        ]
      },
      {
        _id: '5',
        name: '庆典物料',
        icon: '🎪',
        description: '庆典活动物料',
        children: [
          { _id: '5-1', name: '充气拱门', icon: '🎈' },
          { _id: '5-2', name: '空飘气球', icon: '🎈' },
          { _id: '5-3', name: '横幅标语', icon: '📜' }
        ]
      },
      {
        _id: '6',
        name: '更多服务',
        icon: '📦',
        description: '更多精彩服务',
        children: [
          { _id: '6-1', name: '定制服务', icon: '🎨' },
          { _id: '6-2', name: '活动策划', icon: '📋' },
          { _id: '6-3', name: '现场执行', icon: '👷' }
        ]
      }
    ];
  },

  // 默认联系方式
  getDefaultContact() {
    return {
      phone: '400-888-8888',
      wechat: 'weidong888',
      email: 'info@weidong.com',
      address: '深圳市南山区科技园',
      businessHours: '周一至周日 9:00-18:00'
    };
  }
});