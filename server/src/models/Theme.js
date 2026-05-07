/**
 * 主题配置模型
 * Theme Model - 支持多主题切换
 */

const mongoose = require('mongoose');

const themeSchema = new mongoose.Schema({
  // 主题标识（唯一）
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  
  // 主题名称
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // 主题描述
  description: {
    type: String,
    default: ''
  },
  
  // 主题图标（emoji）
  icon: {
    type: String,
    default: '🎨'
  },

  // Logo图片URL
  logo: {
    type: String,
    default: ''
  },

  // 品牌标语
  slogan: {
    type: String,
    default: '专业互动道具服务商'
  },
  
  // 是否为默认主题
  isDefault: {
    type: Boolean,
    default: false
  },
  
  // 是否启用
  isActive: {
    type: Boolean,
    default: true
  },
  
  // 配色方案
  colors: {
    // 主色（primary color）
    primary: {
      type: String,
      default: '#C9393B'
    },
    // 主色变体
    primaryLight: {
      type: String,
      default: '#E85A5C'
    },
    // 主色暗色
    primaryDark: {
      type: String,
      default: '#A32D2E'
    },
    
    // 辅助色（accent color）
    accent: {
      type: String,
      default: '#D4A84B'
    },
    accentLight: {
      type: String,
      default: '#E8C06A'
    },
    
    // 背景色
    background: {
      type: String,
      default: '#FAFAF8'
    },
    backgroundGradient: {
      type: String,
      default: 'linear-gradient(180deg, #FAFAF8 0%, #FFF9F0 100%)'
    },
    
    // 卡片背景
    cardBackground: {
      type: String,
      default: '#FFFFFF'
    },
    
    // 文字颜色
    textPrimary: {
      type: String,
      default: '#1A1A1A'
    },
    textSecondary: {
      type: String,
      default: '#2C3E50'
    },
    textMuted: {
      type: String,
      default: '#666666'
    },
    
    // 边框颜色
    border: {
      type: String,
      default: '#E8E8E8'
    },
    borderGold: {
      type: String,
      default: '#E8D5A3'
    },
    
    // 阴影颜色
    shadow: {
      type: String,
      default: 'rgba(0, 0, 0, 0.06)'
    }
  },
  
  // 渐变色配置（用于卡片背景）
  gradients: {
    type: [String],
    default: [
      'linear-gradient(135deg, #C9393B, #E85A5C)',
      'linear-gradient(135deg, #D4A84B, #E8C06A)',
      'linear-gradient(135deg, #3D8B7A, #5AA896)',
      'linear-gradient(135deg, #2C3E50, #4A6580)',
      'linear-gradient(135deg, #8B5A2B, #A67039)',
      'linear-gradient(135deg, #6B4C8A, #8A6BA8)'
    ]
  },
  
  // 排序
  sort: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// 获取当前激活的主题
themeSchema.statics.getActiveTheme = async function() {
  const theme = await this.findOne({ isActive: true, isDefault: true });
  return theme || await this.findOne({ isActive: true }).sort({ sort: 1 });
};

// 激活指定主题
themeSchema.statics.activateTheme = async function(themeId) {
  // 先禁用所有主题
  await this.updateMany({}, { isDefault: false });
  // 激活指定主题
  return await this.findByIdAndUpdate(themeId, { isDefault: true }, { new: true });
};

module.exports = mongoose.model('Theme', themeSchema);
