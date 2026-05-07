/**
 * 业务/服务详情模型
 * src/models/Service.js
 */

const mongoose = require('mongoose');

const propSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  icon: String
}, { _id: false });

const flowStepSchema = new mongoose.Schema({
  step: Number,
  title: { type: String, required: true },
  desc: String,
  description: String
}, { _id: false });

const serviceSchema = new mongoose.Schema({
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  subCategoryId: String,
  title: { type: String, required: true },
  description: String,
  content: String,
  coverImage: String,
  images: [String],
  videoUrl: String,
  videoCover: String,
  props: [propSchema],
  flowSteps: [flowStepSchema],
  tags: [String],
  // 展示形式：grid=仅宫格图, video=仅视频, mixed=视频+宫格混合
  contentDisplay: { type: String, enum: ['grid', 'video', 'mixed'], default: 'grid' },
  // 宫格数量：4/6/9（仅grid和mixed模式生效）
  displayMode: { type: String, enum: ['4', '6', '9'], default: '9' },
  status: { type: String, enum: ['online', 'draft'], default: 'online' },
  order: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);