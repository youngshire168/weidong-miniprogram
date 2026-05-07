/**
 * 管理员模型
 * src/models/Admin.js
 */

const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  nickname: String,
  role: { type: String, enum: ['admin', 'super_admin'], default: 'admin' },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' }
}, {
  timestamps: true
});

// 保存前加密密码
adminSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    const bcrypt = require('bcryptjs');
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

module.exports = mongoose.model('Admin', adminSchema);
