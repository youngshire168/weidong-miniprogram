/**
 * 微动文化 - 子业务列表页
 * pages/category/list.js
 * 科技感科幻风格
 */

const app = getApp();

Page({
  data: {
    categoryId: '',
    categoryName: '业务分类',
    subCategories: [],
    loading: true
  },

  onLoad: function(options) {
    var id = options.id;
    var name = options.name;
    this.setData({
      categoryId: id,
      categoryName: decodeURIComponent(name) || '业务分类'
    });

    wx.setNavigationBarTitle({
      title: this.data.categoryName
    });

    this.loadSubCategories();
  },

  onShow: function() {
    this.setData({ loading: true });
    this.loadSubCategories();
  },

  onPullDownRefresh: function() {
    this.loadSubCategories();
    wx.stopPullDownRefresh();
  },

  getImageUrl: function(relativePath) {
    if (!relativePath) return '';
    if (relativePath.indexOf('http') === 0) return relativePath;
    return (app.globalData.API_BASE || '').replace('/api', '') + relativePath;
  },

  onImageError: function(e) {
    var index = e.currentTarget.dataset.index;
    var subCategories = this.data.subCategories;
    if (subCategories[index]) {
      subCategories[index].imageError = true;
      this.setData({ subCategories: subCategories });
    }
  },

  loadSubCategories: function() {
    var that = this;
    that.setData({ loading: true });

    var API = app.globalData.API_BASE || 'http://127.0.0.1:3000/api';
    var categoryId = that.data.categoryId;
    
    console.log('=== 子业务列表加载 ===');
    console.log('API地址:', API);
    console.log('categoryId:', categoryId);

    var loadFromServices = function(callback) {
      var url = API + '/services?categoryId=' + categoryId;
      console.log('请求URL:', url);
      
      wx.request({
        url: url,
        method: 'GET',
        timeout: 15000,
        success: function(res) {
          console.log('Services API 响应:', res.statusCode, res.data);
          if (res.statusCode === 200 && res.data && res.data.code === 200 && res.data.data) {
            var services = [];
            for (var i = 0; i < res.data.data.length; i++) {
              var service = res.data.data[i];
              services.push({
                _id: service._id,
                name: service.name,
                description: service.description,
                coverImage: that.getImageUrl(service.coverImage),
                imageError: false,
                price: service.price,
                unit: service.unit,
                detail: service.detail
              });
            }
            if (services.length > 0) {
              that.setData({
                subCategories: services,
                loading: false
              });
              console.log('数据设置成功');
              callback && callback(true);
              return;
            }
          }
          callback && callback(false);
        },
        fail: function(e) {
          console.error('Services API 请求失败:', e);
          callback && callback(false);
        }
      });
    };

    var loadFromCategories = function(callback) {
      wx.request({
        url: API + '/categories',
        method: 'GET',
        timeout: 15000,
        success: function(catRes) {
          console.log('Categories API 响应:', catRes.statusCode);
          if (catRes.statusCode === 200 && catRes.data && catRes.data.code === 200) {
            var allCategories = catRes.data.data || [];
            var matched = null;
            for (var i = 0; i < allCategories.length; i++) {
              if (allCategories[i]._id === categoryId) {
                matched = allCategories[i];
                break;
              }
            }
            console.log('匹配到的分类:', matched ? matched.name : '未找到');
            if (matched && Array.isArray(matched.children) && matched.children.length > 0) {
              var children = [];
              for (var j = 0; j < matched.children.length; j++) {
                var child = matched.children[j];
                children.push({
                  _id: child._id,
                  name: child.name,
                  description: child.description,
                  coverImage: that.getImageUrl(child.coverImage),
                  imageError: false,
                  price: child.price,
                  unit: child.unit,
                  detail: child.detail
                });
              }
              that.setData({
                subCategories: children,
                loading: false
              });
              console.log('使用children数据');
              callback && callback(true);
              return;
            }
          }
          callback && callback(false);
        },
        fail: function(e) {
          console.error('Categories API 请求失败:', e);
          callback && callback(false);
        }
      });
    };

    loadFromServices(function(success) {
      if (!success) {
        loadFromCategories(function(success2) {
          if (!success2) {
            var cached = null;
            var categories = app.globalData.categories || [];
            for (var i = 0; i < categories.length; i++) {
              if (categories[i]._id === categoryId) {
                cached = categories[i];
                break;
              }
            }
            var fallback = Array.isArray(cached && cached.children) ? cached.children : [];
            console.log('使用兜底数据:', fallback.length, '条');
            that.setData({
              subCategories: fallback,
              loading: false
            });
          }
        });
      }
    });
  },

  onServiceTap: function(e) {
    var id = e.currentTarget.dataset.id;
    var item = e.currentTarget.dataset.item;
    var title = item ? (item.name || item.title) : '';
    wx.navigateTo({
      url: '/pages/service/detail?id=' + id + '&title=' + encodeURIComponent(title)
    });
  }
});