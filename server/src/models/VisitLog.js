/**
 * 访问记录模型
 * src/models/VisitLog.js
 */

const mongoose = require('mongoose');

const visitLogSchema = new mongoose.Schema({
  // 访问时间
  visitDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  // 访问来源页面
  page: {
    type: String,
    default: 'index'
  },
  // 用户 IP（脱敏处理）
  ip: {
    type: String,
    default: ''
  },
  // User-Agent
  userAgent: {
    type: String,
    default: ''
  },
  // 访问平台: miniprogram, admin, other
  platform: {
    type: String,
    default: 'miniprogram'
  }
}, {
  timestamps: true
});

// 索引优化
visitLogSchema.index({ visitDate: -1 });

module.exports = mongoose.model('VisitLog', visitLogSchema);
