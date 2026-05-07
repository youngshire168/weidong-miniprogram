/**
 * 微动文化 - 业务详情页
 * pages/service/detail.js
 * 科技感中国红风格
 */

const app = getApp();

Page({
  data: {
    serviceId: '',
    title: '',
    detail: null,
    loading: true,
    gridCols: 3
  },

  onLoad: function(options) {
    var id = options.id;
    var title = options.title;
    this.setData({
      serviceId: id,
      title: decodeURIComponent(title) || ''
    });
    this.loadServiceDetail();
  },

  getImageUrl: function(relativePath) {
    if (!relativePath) return '';
    if (relativePath.indexOf('http') === 0) return relativePath;
    return (app.globalData.API_BASE || '').replace('/api', '') + relativePath;
  },

  processImages: function(images) {
    var that = this;
    if (!images || !Array.isArray(images)) return [];
    var result = [];
    for (var i = 0; i < images.length; i++) {
      result.push(that.getImageUrl(images[i]));
    }
    return result;
  },

  loadServiceDetail: function() {
    var that = this;
    that.setData({ loading: true });

    var API = app.globalData.API_BASE || 'http://127.0.0.1:3000/api';
    
    wx.request({
      url: API + '/services/detail/' + that.data.serviceId,
      method: 'GET',
      timeout: 15000,
      success: function(res) {
        if (res.statusCode === 200 && res.data && res.data.code === 200) {
          var data = res.data.data;

          if (data.title) {
            wx.setNavigationBarTitle({
              title: data.title
            });
            that.setData({ title: data.title });
          }

          data.images = that.processImages(data.images);
          data.videoUrl = that.getImageUrl(data.videoUrl);

          var imageCount = data.images ? data.images.length : 0;
          var displayMode = data.displayMode ? String(data.displayMode).trim() : '';

          console.log('宫格计算参数:', {
            imageCount: imageCount,
            displayMode: displayMode,
            originalDisplayMode: data.displayMode
          });

          var gridCols = 3;

          if (displayMode === '4' || displayMode === '6') {
            gridCols = 2;
            console.log('根据displayMode设置2列:', displayMode);
          } else if (displayMode === '9') {
            gridCols = 3;
            console.log('根据displayMode设置3列:', displayMode);
          } else if (imageCount === 4 || imageCount === 6) {
            gridCols = 2;
            console.log('根据图片数量设置2列:', imageCount);
          } else if (imageCount === 9) {
            gridCols = 3;
            console.log('根据图片数量设置3列:', imageCount);
          } else if (imageCount <= 6 && imageCount > 0) {
            gridCols = 2;
            console.log('其他情况默认2列:', imageCount);
          } else if (imageCount > 6) {
            gridCols = 3;
            console.log('超过6张默认3列:', imageCount);
          } else {
            console.log('无图片，使用默认3列');
          }

          that.setData({
            detail: data,
            gridCols: gridCols,
            loading: false
          });
        } else {
          that.setData({
            detail: that.getMockDetail(),
            loading: false
          });
        }
      },
      fail: function(e) {
        console.error('加载业务详情失败', e);
        that.setData({
          detail: that.getMockDetail(),
          loading: false
        });
      }
    });
  },

  getMockDetail: function() {
    return {
      _id: this.data.serviceId,
      title: this.data.title || '业务服务',
      videoUrl: '',
      images: [],
      displayMode: '9',
      description: '暂无详细介绍，请联系客服获取更多资讯。',
      props: [],
      flowSteps: []
    };
  },

  onPreviewImage: function(e) {
    var index = e.currentTarget.dataset.index;
    var images = this.data.detail && this.data.detail.images || [];

    wx.previewImage({
      current: images[index],
      urls: images
    });
  },

  onCallPhone: function() {
    var phone = app.globalData.contact && app.globalData.contact.phone || '400-888-8888';
    wx.makePhoneCall({
      phoneNumber: phone.replace(/-/g, '')
    });
  },

  onVideoLongPress: function() {
    var that = this;
    var videoUrl = this.data.detail && this.data.detail.videoUrl;
    
    if (!videoUrl) {
      wx.showToast({
        title: '视频地址无效',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '下载视频',
      content: '是否将视频保存到相册？',
      success: function(res) {
        if (res.confirm) {
          that.downloadVideo(videoUrl);
        }
      }
    });
  },

  downloadVideo: function(videoUrl) {
    wx.showLoading({
      title: '下载中...',
      mask: true
    });

    wx.downloadFile({
      url: videoUrl,
      success: function(res) {
        if (res.statusCode === 200) {
          wx.saveVideoToPhotosAlbum({
            filePath: res.tempFilePath,
            success: function() {
              wx.hideLoading();
              wx.showToast({
                title: '已保存到相册',
                icon: 'success'
              });
            },
            fail: function(err) {
              wx.hideLoading();
              if (err.errMsg.indexOf('auth deny') !== -1) {
                wx.showModal({
                  title: '提示',
                  content: '需要您授权保存相册权限',
                  confirmText: '去授权',
                  success: function(res) {
                    if (res.confirm) {
                      wx.openSetting();
                    }
                  }
                });
              } else {
                wx.showToast({
                  title: '保存失败',
                  icon: 'none'
                });
              }
            }
          });
        } else {
          wx.hideLoading();
          wx.showToast({
            title: '下载失败',
            icon: 'none'
          });
        }
      },
      fail: function() {
        wx.hideLoading();
        wx.showToast({
          title: '下载失败',
          icon: 'none'
        });
      }
    });
  },

  onShareAppMessage: function() {
    var title = this.data.detail && this.data.detail.title || '微动文化业务介绍';
    return {
      title: title,
      path: '/pages/service/detail?id=' + this.data.serviceId + '&title=' + encodeURIComponent(this.data.title)
    };
  }
});