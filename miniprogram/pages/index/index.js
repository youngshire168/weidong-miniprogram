/**
 * 微动文化 - 首页
 * pages/index/index.js
 * 科技感科幻风格：Logo + 业务分类 + 页脚
 */

const app = getApp();

Page({
  data: {
    categories: [],
    contact: null,
    loading: true,
    logoUrl: '',
    brandSlogan: '专业互动道具服务商',
    displaySlogan: '',
    sloganTyping: true,
    bgMusicUrl: '',
    isPlaying: false
  },

  _typeTimer: null,
  _bgMusic: null,

  onLoad: function() {
    console.log('首页开始加载');
    console.log('当前API_BASE:', app.globalData.API_BASE);
    
    // 先显示默认数据，确保页面不会空白
    this.setData({
      categories: this.getDefaultCategories(),
      contact: this.getDefaultContact(),
      logoUrl: '',
      loading: false
    });
    
    this.startTypewriter(this.data.brandSlogan);
    
    // 然后从API获取最新数据
    this.refreshAllData();
  },

  onShow: function() {
    // 每次页面显示时，都刷新最新数据
    console.log('页面显示，刷新数据...');
    this.refreshAllData();
  },

  // 等待 app.js 数据加载完成
  waitForDataLoad: function() {
    const that = this;
    const checkData = () => {
      if (app.globalData.contact && app.globalData.contact.logo) {
        // 数据已加载完成，更新 logo
        const fullLogoUrl = that.getFullImageUrl(app.globalData.contact.logo);
        that.setData({
          logoUrl: fullLogoUrl
        });
      } else {
        // 如果还没加载，继续检查
        setTimeout(checkData, 300);
      }
    };
    checkData();
  },

  onUnload: function() {
    if (this._typeTimer) {
      clearTimeout(this._typeTimer);
      this._typeTimer = null;
    }
  },

  startTypewriter: function(text) {
    let index = 0;
    const typeNext = () => {
      if (index <= text.length) {
        this.setData({
          displaySlogan: text.substring(0, index),
          sloganTyping: true
        });
        index++;
        this._typeTimer = setTimeout(typeNext, 150);
      } else {
        this.setData({
          sloganTyping: false
        });
      }
    };
    typeNext();
  },

  loadData: function() {
    // 先尝试从全局数据加载
    if (app.globalData.categories && app.globalData.categories.length > 0) {
      const logoUrl = app.globalData.contact?.logo ? this.getFullImageUrl(app.globalData.contact.logo) : '';
      this.setData({
        categories: this.formatCategories(app.globalData.categories),
        contact: app.globalData.contact,
        logoUrl: logoUrl,
        loading: false
      });
    } else {
      // 使用默认数据
      this.setData({
        categories: this.getDefaultCategories(),
        contact: this.getDefaultContact(),
        logoUrl: '',
        loading: false
      });
    }
    
    // 额外尝试：直接从 API 重新获取 contact 数据
    this.refreshContactData();
  },

  // 刷新所有数据（分类 + 联系方式）
  refreshAllData: function() {
    console.log('开始刷新所有数据...');
    this.refreshCategories();
    this.refreshContactData();
  },

  // 直接从 API 刷新分类数据
  refreshCategories: function() {
    console.log('开始刷新分类数据...');
    const that = this;
    const requestUrl = `${app.globalData.API_BASE}/categories`;
    console.log('分类请求URL:', requestUrl);
    
    wx.request({
      url: requestUrl,
      method: 'GET',
      success: function(res) {
        console.log('分类API返回结果:', res);
        if (res && res.data && res.data.code === 200 && res.data.data) {
          const categories = res.data.data;
          console.log('获取到分类数据:', categories);
          
          // 更新全局数据缓存
          app.globalData.categories = categories;
          
          // 更新页面显示
          that.setData({
            categories: that.formatCategories(categories)
          });
          
          console.log('分类数据已更新！');
        }
      },
      fail: function(err) {
        console.log('获取分类失败:', err);
      }
    });
  },

  // 直接从 API 刷新 contact 数据
  refreshContactData: function() {
    console.log('开始调用 refreshContactData');
    const that = this;
    const requestUrl = `${app.globalData.API_BASE}/contact`;
    console.log('请求URL:', requestUrl);
    
    wx.request({
      url: requestUrl,
      method: 'GET',
      success: function(res) {
        console.log('API返回结果:', res);
        if (res && res.data && res.data.code === 200 && res.data.data) {
          const contact = res.data.data;
          console.log('获取到contact数据:', contact);
          
          const updateData = { contact: contact };
          
          if (contact.logo) {
            console.log('从API获取到logo:', contact.logo);
            updateData.logoUrl = that.getFullImageUrl(contact.logo);
            console.log('完整logoURL:', updateData.logoUrl);
          }
          
          if (contact.bgMusic) {
            console.log('从API获取到bgMusic:', contact.bgMusic);
            updateData.bgMusicUrl = that.getFullImageUrl(contact.bgMusic);
            console.log('完整bgMusicURL:', updateData.bgMusicUrl);
          }
          
          that.setData(updateData);
          
          // 自动播放背景音乐
          if (updateData.bgMusicUrl) {
            setTimeout(() => {
              that.playMusic();
            }, 1000);
          }
        }
      },
      fail: function(err) {
        console.log('获取contact失败:', err);
      }
    });
  },

  // 获取完整的图片URL
  getFullImageUrl: function(url) {
    if (!url) return '';
    // 从API_BASE中提取域名部分
    const apiBase = app.globalData.API_BASE;
    const baseUrl = apiBase.replace(/\/api$/, ''); // 去掉 /api
    
    let fullUrl = '';
    // 如果是完整URL，替换域名为当前使用的域名
    if (url.startsWith('http://') || url.startsWith('https://')) {
      fullUrl = url.replace(/^https?:\/\/[^/]+/, baseUrl);
    } else if (url.startsWith('/')) {
      fullUrl = baseUrl + url;
    } else {
      fullUrl = url;
    }
    
    // iOS兼容：添加时间戳参数避免缓存问题
    const timestamp = Date.now();
    const separator = fullUrl.includes('?') ? '&' : '?';
    return `${fullUrl}${separator}t=${timestamp}`;
  },

  formatCategories: function(categories) {
    return categories.map(cat => ({
      ...cat,
      iconUrl: cat.iconUrl || this.getIconUrl(cat.name)
    }));
  },

  getIconUrl: function(name) {
    const iconMap = {
      '启动道具': '/assets/icons/qidong.png',
      '揭幕仪式': '/assets/icons/jiemu.png',
      '舞台特效': '/assets/icons/wutai.png',
      '创意互动': '/assets/icons/hudong.png',
      '庆典物料': '/assets/icons/wuliao.png',
      '更多服务': '/assets/icons/more.png'
    };
    return iconMap[name] || '/assets/icons/more.png';
  },

  getDefaultCategories: function() {
    return [
      { _id: '1', name: '启动道具', iconUrl: '/assets/icons/qidong.png', description: '启动仪式专用道具' },
      { _id: '2', name: '揭幕仪式', iconUrl: '/assets/icons/jiemu.png', description: '揭幕庆典专用道具' },
      { _id: '3', name: '舞台特效', iconUrl: '/assets/icons/wutai.png', description: '舞台视觉特效' },
      { _id: '4', name: '创意互动', iconUrl: '/assets/icons/hudong.png', description: '创意互动装置' },
      { _id: '5', name: '庆典物料', iconUrl: '/assets/icons/wuliao.png', description: '庆典活动物料' },
      { _id: '6', name: '更多服务', iconUrl: '/assets/icons/more.png', description: '更多精彩服务' }
    ];
  },

  getDefaultContact: function() {
    return {
      phone: '400-888-8888',
      wechat: 'weidong888',
      email: 'info@weidong.com',
      address: '深圳市南山区科技园',
      businessHours: '周一至周日 9:00-18:00'
    };
  },

  onCategoryTap: function(e) {
    const id = e.currentTarget.dataset.id;
    const name = e.currentTarget.dataset.name;
    wx.navigateTo({
      url: `/pages/category/list?id=${id}&name=${name}`
    });
  },

  onLogoError: function() {
    console.log('Logo加载失败，使用文字替代');
    this.setData({ logoUrl: '' });
  },

  onIconError: function(e) {
    const index = e.currentTarget.dataset.index;
    const categories = this.data.categories;
    if (categories[index]) {
      categories[index].iconUrl = '/assets/icons/more.png';
      this.setData({ categories });
    }
  },

  onCallPhone: function() {
    const phone = this.data.contact?.phone || '400-888-8888';
    wx.makePhoneCall({
      phoneNumber: phone
    });
  },

  onNavigate: function() {
    const address = this.data.contact?.address || '深圳市南山区科技园';
    wx.openLocation({
      latitude: 22.5431,
      longitude: 114.0579,
      name: '微动文化',
      address: address,
      scale: 18
    });
  },

  onCopyPhone: function() {
    const phone = this.data.contact?.phone || '400-888-8888';
    wx.setClipboardData({
      data: phone,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success'
        });
      }
    });
  },

  onCopyWechat: function() {
    const wechat = this.data.contact?.wechat || 'weidong888';
    wx.setClipboardData({
      data: wechat,
      success: () => {
        wx.showToast({
          title: '已复制微信号',
          icon: 'success'
        });
      }
    });
  },

  onCopyAddress: function() {
    const address = this.data.contact?.address || '深圳市南山区科技园';
    wx.setClipboardData({
      data: address,
      success: () => {
        wx.showToast({
          title: '已复制地址',
          icon: 'success'
        });
      }
    });
  },

  // 切换背景音乐播放/暂停
  toggleMusic: function() {
    if (!this.data.bgMusicUrl) return;
    
    if (this.data.isPlaying) {
      this.pauseMusic();
    } else {
      this.playMusic();
    }
  },

  // 播放背景音乐
  playMusic: function() {
    const that = this;
    
    if (!this._bgMusic) {
      this._bgMusic = wx.createInnerAudioContext();
      this._bgMusic.src = this.data.bgMusicUrl;
      this._bgMusic.loop = true;
      
      this._bgMusic.onPlay(() => {
        console.log('背景音乐开始播放');
        that.setData({ isPlaying: true });
      });
      
      this._bgMusic.onPause(() => {
        console.log('背景音乐暂停');
        that.setData({ isPlaying: false });
      });
      
      this._bgMusic.onStop(() => {
        console.log('背景音乐停止');
        that.setData({ isPlaying: false });
      });
      
      this._bgMusic.onError((err) => {
        console.error('背景音乐播放错误:', err);
        that.setData({ isPlaying: false });
      });
    }
    
    this._bgMusic.play();
  },

  // 暂停背景音乐
  pauseMusic: function() {
    if (this._bgMusic) {
      this._bgMusic.pause();
    }
  },

  onHide: function() {
    if (this._bgMusic && this.data.isPlaying) {
      this._bgMusic.pause();
    }
  }
});
