/**
 * 联系方式模型
 * src/models/Contact.js
 */

const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  phone: { type: String, default: '400-888-8888' },
  wechat: { type: String, default: 'weidong888' },
  email: String,
  address: String,
  latitude: Number,
  longitude: Number,
  qrCode: String,
  logo: String,
  businessHours: String,
  bgMusic: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Contact', contactSchema);
