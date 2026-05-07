/**
 * 主题管理 API 路由
 * /api/themes/*
 */

const express = require('express');
const router = express.Router();
const Theme = require('../models/Theme');

// 预设主题数据
const PRESET_THEMES = [
  {
    code: 'guochao',
    name: '国潮风',
    description: '传统国潮风格，朱砂红配琉璃金，彰显中国文化底蕴',
    icon: '🏮',
    isDefault: true,
    colors: {
      primary: '#C9393B',
      primaryLight: '#E85A5C',
      primaryDark: '#A32D2E',
      accent: '#D4A84B',
      accentLight: '#E8C06A',
      background: '#FAFAF8',
      backgroundGradient: 'linear-gradient(180deg, #FAFAF8 0%, #FFF9F0 100%)',
      cardBackground: '#FFFFFF',
      textPrimary: '#1A1A1A',
      textSecondary: '#2C3E50',
      textMuted: '#666666',
      border: '#E8E8E8',
      borderGold: '#E8D5A3',
      shadow: 'rgba(0, 0, 0, 0.06)'
    },
    gradients: [
      'linear-gradient(135deg, #C9393B, #E85A5C)',
      'linear-gradient(135deg, #D4A84B, #E8C06A)',
      'linear-gradient(135deg, #3D8B7A, #5AA896)',
      'linear-gradient(135deg, #2C3E50, #4A6580)',
      'linear-gradient(135deg, #8B5A2B, #A67039)',
      'linear-gradient(135deg, #6B4C8A, #8A6BA8)'
    ],
    sort: 1
  },
  {
    code: 'business',
    name: '商务蓝',
    description: '专业商务风格，深蓝配金色，适合正式场合',
    icon: '💼',
    colors: {
      primary: '#1A365D',
      primaryLight: '#2C5282',
      primaryDark: '#0D1B2A',
      accent: '#D4AF37',
      accentLight: '#F0D060',
      background: '#F7FAFC',
      backgroundGradient: 'linear-gradient(180deg, #F7FAFC 0%, #EDF2F7 100%)',
      cardBackground: '#FFFFFF',
      textPrimary: '#1A202C',
      textSecondary: '#2D3748',
      textMuted: '#718096',
      border: '#E2E8F0',
      borderGold: '#D4AF37',
      shadow: 'rgba(0, 0, 0, 0.08)'
    },
    gradients: [
      'linear-gradient(135deg, #1A365D, #2C5282)',
      'linear-gradient(135deg, #D4AF37, #F0D060)',
      'linear-gradient(135deg, #2B6CB0, #4299E1)',
      'linear-gradient(135deg, #234E70, #3182CE)',
      'linear-gradient(135deg, #1A365D, #D4AF37)',
      'linear-gradient(135deg, #2D3748, #4A5568)'
    ],
    sort: 2
  },
  {
    code: 'fresh',
    name: '清新绿',
    description: '清新自然风格，翠绿配白色，清新舒适',
    icon: '🌿',
    colors: {
      primary: '#38A169',
      primaryLight: '#48BB78',
      primaryDark: '#276749',
      accent: '#D69E2E',
      accentLight: '#ECC94B',
      background: '#F0FFF4',
      backgroundGradient: 'linear-gradient(180deg, #F0FFF4 0%, #C6F6D5 100%)',
      cardBackground: '#FFFFFF',
      textPrimary: '#1A202C',
      textSecondary: '#2D3748',
      textMuted: '#718096',
      border: '#C6F6D5',
      borderGold: '#D69E2E',
      shadow: 'rgba(56, 161, 105, 0.1)'
    },
    gradients: [
      'linear-gradient(135deg, #38A169, #48BB78)',
      'linear-gradient(135deg, #D69E2E, #ECC94B)',
      'linear-gradient(135deg, #319795, #4FD1C5)',
      'linear-gradient(135deg, #2F855A, #38A169)',
      'linear-gradient(135deg, #276749, #38A169)',
      'linear-gradient(135deg, #234E52, #38A169)'
    ],
    sort: 3
  },
  {
    code: 'energy',
    name: '活力橙',
    description: '活力时尚风格，橙色配深灰，充满活力',
    icon: '🔥',
    colors: {
      primary: '#DD6B20',
      primaryLight: '#ED8936',
      primaryDark: '#C05621',
      accent: '#805AD5',
      accentLight: '#B794F4',
      background: '#FFFAF0',
      backgroundGradient: 'linear-gradient(180deg, #FFFAF0 0%, #FEEBC8 100%)',
      cardBackground: '#FFFFFF',
      textPrimary: '#1A202C',
      textSecondary: '#2D3748',
      textMuted: '#718096',
      border: '#FEEBC8',
      borderGold: '#DD6B20',
      shadow: 'rgba(221, 107, 32, 0.12)'
    },
    gradients: [
      'linear-gradient(135deg, #DD6B20, #ED8936)',
      'linear-gradient(135deg, #805AD5, #B794F4)',
      'linear-gradient(135deg, #C05621, #DD6B20)',
      'linear-gradient(135deg, #DD6B20, #38B2AC)',
      'linear-gradient(135deg, #2D3748, #DD6B20)',
      'linear-gradient(135deg, #ED8936, #F6AD55)'
    ],
    sort: 4
  }
];

// 初始化预设主题
router.post('/init', async (req, res) => {
  try {
    for (const themeData of PRESET_THEMES) {
      await Theme.findOneAndUpdate(
        { code: themeData.code },
        themeData,
        { upsert: true, new: true }
      );
    }
    res.json({ code: 200, message: '主题初始化成功', data: PRESET_THEMES });
  } catch (error) {
    console.error('初始化主题失败:', error);
    res.status(500).json({ code: 500, message: '初始化失败', error: error.message });
  }
});

// 获取所有主题
router.get('/', async (req, res) => {
  try {
    const themes = await Theme.find().sort({ sort: 1, createdAt: 1 });
    res.json({ code: 200, data: themes });
  } catch (error) {
    console.error('获取主题列表失败:', error);
    res.status(500).json({ code: 500, message: '获取失败', error: error.message });
  }
});

// 获取当前激活的主题
router.get('/active', async (req, res) => {
  try {
    let theme = await Theme.getActiveTheme();
    
    // 如果没有主题，初始化默认主题
    if (!theme) {
      const defaultTheme = PRESET_THEMES[0];
      await Theme.findOneAndUpdate(
        { code: defaultTheme.code },
        defaultTheme,
        { upsert: true, new: true }
      );
      theme = await Theme.findOne({ code: defaultTheme.code });
    }
    
    res.json({ code: 200, data: theme });
  } catch (error) {
    console.error('获取激活主题失败:', error);
    res.status(500).json({ code: 500, message: '获取失败', error: error.message });
  }
});

// 激活指定主题
router.post('/:id/activate', async (req, res) => {
  try {
    const { id } = req.params;
    const theme = await Theme.activateTheme(id);
    
    if (!theme) {
      return res.status(404).json({ code: 404, message: '主题不存在' });
    }
    
    res.json({ code: 200, message: '主题激活成功', data: theme });
  } catch (error) {
    console.error('激活主题失败:', error);
    res.status(500).json({ code: 500, message: '激活失败', error: error.message });
  }
});

// 创建/更新主题
router.post('/', async (req, res) => {
  try {
    const themeData = req.body;
    
    if (themeData._id) {
      // 更新
      const theme = await Theme.findByIdAndUpdate(
        themeData._id,
        themeData,
        { new: true }
      );
      res.json({ code: 200, message: '主题更新成功', data: theme });
    } else {
      // 创建
      const theme = new Theme(themeData);
      await theme.save();
      res.json({ code: 200, message: '主题创建成功', data: theme });
    }
  } catch (error) {
    console.error('保存主题失败:', error);
    res.status(500).json({ code: 500, message: '保存失败', error: error.message });
  }
});

// 更新主题（PUT方式，用于部分更新）
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // 只更新提供的字段
    const theme = await Theme.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );
    
    if (!theme) {
      return res.status(404).json({ code: 404, message: '主题不存在' });
    }
    
    res.json({ code: 200, message: '主题更新成功', data: theme });
  } catch (error) {
    console.error('更新主题失败:', error);
    res.status(500).json({ code: 500, message: '更新失败', error: error.message });
  }
});

// 删除主题
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Theme.findByIdAndDelete(id);
    res.json({ code: 200, message: '主题删除成功' });
  } catch (error) {
    console.error('删除主题失败:', error);
    res.status(500).json({ code: 500, message: '删除失败', error: error.message });
  }
});

module.exports = router;
