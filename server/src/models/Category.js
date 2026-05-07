/**
 * 分类模型
 * src/models/Category.js
 */

const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  icon: String,
  coverImage: String,
  order: { type: Number, default: 0 },
  tags: [String]
}, { _id: true });

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  icon: String,
  coverImage: String,
  order: { type: Number, default: 0 },
  bgColor: String,
  children: [childSchema],
  status: { type: String, enum: ['online', 'draft'], default: 'online' }
}, {
  timestamps: true
});

// 按order排序
categorySchema.pre('find', function() {
  this.sort({ order: 1 });
});

module.exports = mongoose.model('Category', categorySchema);