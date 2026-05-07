/**
 * 公开API路由
 * src/routes/public.js
 */

const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const Service = require('../models/Service');
const Contact = require('../models/Contact');

// 默认数据（当MongoDB不可用时）
const defaultCategories = [
  {
    _id: '1',
    name: '启动道具',
    description: '启动仪式专用道具',
    bgColor: 'linear-gradient(135deg, #C9393B, #E85A5C)',
    children: [
      { _id: '1-1', name: '能量启动柱', description: '高端大气启动道具' },
      { _id: '1-2', name: '金钥匙启动', description: '尊贵典雅启动道具' },
      { _id: '1-3', name: '推杆启动', description: '震撼视觉启动道具' }
    ]
  },
  {
    _id: '2',
    name: '揭幕仪式',
    description: '揭幕庆典专用道具',
    bgColor: 'linear-gradient(135deg, #D4A84B, #E8C06A)',
    children: [
      { _id: '2-1', name: '红绸揭幕', description: '传统喜庆揭幕道具' },
      { _id: '2-2', name: '水晶球揭幕', description: '现代科技揭幕道具' },
      { _id: '2-3', name: '推拉式揭幕', description: '简约大方揭幕道具' }
    ]
  },
  {
    _id: '3',
    name: '舞台特效',
    description: '舞台视觉特效',
    bgColor: 'linear-gradient(135deg, #3D8B7A, #5AA896)',
    children: [
      { _id: '3-1', name: '干冰烟雾机', description: '营造梦幻舞台效果' },
      { _id: '3-2', name: '舞台灯光', description: '专业舞台灯光设备' },
      { _id: '3-3', name: '彩烟特效', description: '五彩斑斓视觉盛宴' }
    ]
  },
  {
    _id: '4',
    name: '创意互动',
    description: '创意互动装置',
    bgColor: 'linear-gradient(135deg, #2C3E50, #4A6580)',
    children: [
      { _id: '4-1', name: '电子签到', description: '智能签到系统' },
      { _id: '4-2', name: '互动大屏', description: '实时互动大屏' },
      { _id: '4-3', name: '微信抽奖', description: '微信抽奖互动' }
    ]
  },
  {
    _id: '5',
    name: '庆典物料',
    description: '庆典活动物料',
    bgColor: 'linear-gradient(135deg, #8B5A2B, #A67039)',
    children: [
      { _id: '5-1', name: '充气拱门', description: '庆典充气拱门' },
      { _id: '5-2', name: '空飘气球', description: '空飘气球装饰' },
      { _id: '5-3', name: '横幅标语', description: '定制横幅标语' }
    ]
  },
  {
    _id: '6',
    name: '更多服务',
    description: '更多精彩服务',
    bgColor: 'linear-gradient(135deg, #6B4C8A, #8A6BA8)',
    children: [
      { _id: '6-1', name: '定制服务', description: '个性化定制服务' },
      { _id: '6-2', name: '活动策划', description: '专业活动策划' },
      { _id: '6-3', name: '现场执行', description: '现场执行团队' }
    ]
  }
];

const defaultContact = {
  phone: '400-888-8888',
  wechat: 'weidong888',
  email: 'info@weidong.com',
  address: '深圳市南山区科技园',
  businessHours: '周一至周日 9:00-18:00'
};

// 获取所有分类
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find({ status: 'online' }).sort({ order: 1 });
    
    // 如果数据库中的分类children为空，使用默认的children
    const categoriesWithChildren = categories.map((cat, index) => {
      // 检查children是否存在且为有效数组
      const hasValidChildren = Array.isArray(cat.children) && cat.children.length > 0;
      const defaultCat = defaultCategories.find(d => d.name === cat.name);
      
      return {
        ...cat.toObject(),
        children: hasValidChildren ? cat.children : (defaultCat?.children || [])
      };
    });
    
    res.json({
      code: 200,
      message: '获取成功',
      data: categoriesWithChildren.length > 0 ? categoriesWithChildren : defaultCategories
    });
  } catch (error) {
    console.error('获取分类失败:', error);
    res.json({
      code: 200,
      message: '获取成功（使用默认数据）',
      data: defaultCategories
    });
  }
});

// 获取分类下的业务列表
router.get('/services', async (req, res) => {
  try {
    const { categoryId } = req.query;
    
    if (categoryId) {
      // 将字符串 categoryId 转换为 ObjectId 进行查询
      let services = [];
      try {
        const mongoose = require('mongoose');
        const objectId = new mongoose.Types.ObjectId(categoryId);
        services = await Service.find({ 
          categoryId: objectId, 
          status: 'online' 
        }).sort({ order: 1 });
      } catch (e) {
        console.log('categoryId 格式无效，尝试字符串匹配');
        services = await Service.find({ 
          categoryId: categoryId, 
          status: 'online' 
        }).sort({ order: 1 });
      }
      
      // 如果没有数据，返回默认的子分类
      let category = null;
      try {
        category = await Category.findById(categoryId);
      } catch (e) {
        console.log('category not found');
      }
      
      // 检查分类的children是否有有效数据
      let defaultChildren = [];
      if (category) {
        const defaultCat = defaultCategories.find(d => d.name === category.name);
        defaultChildren = (defaultCat?.children || []) || [];
      }
      
      // 检查children是否有效
      const hasValidChildren = Array.isArray(category?.children) && category.children.length > 0;
      
      res.json({
        code: 200,
        message: '获取成功',
        data: services.length > 0 ? services : (hasValidChildren ? category.children : defaultChildren)
      });
    } else {
      res.json({
        code: 200,
        message: '缺少categoryId参数',
        data: []
      });
    }
  } catch (error) {
    console.error('获取业务列表失败:', error);
    // 返回默认子分类
    const category = defaultCategories.find(c => c._id === req.query.categoryId);
    res.json({
      code: 200,
      message: '获取成功（使用默认数据）',
      data: category?.children || []
    });
  }
});

// 获取业务详情
router.get('/services/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const service = await Service.findById(id);
    if (service) {
      res.json({
        code: 200,
        message: '获取成功',
        data: service
      });
    } else {
      // 返回模拟详情数据
      res.json({
        code: 200,
        message: '获取成功（使用默认数据）',
        data: {
          _id: id,
          title: '能量启动柱',
          description: '能量启动柱是一款高端大气的启动仪式道具，采用优质金属材质，表面镀金处理，彰显尊贵品质。适用于各类庆典、开业、奠基、开盘等活动，为您的活动增添仪式感。',
          images: [],
          props: [
            { name: '启动柱主体', description: '高2米，直径50cm，镀金处理' },
            { name: '底座', description: '实木底座，刻字服务' },
            { name: '聚光支架', description: '不锈钢材质，配灯光效果' }
          ],
          flowSteps: [
            { step: 1, title: '选择模板', desc: '根据活动主题选择启动柱样式' },
            { step: 2, title: '定制刻字', desc: '可定制公司名称、活动主题等' },
            { step: 3, title: '现场布置', desc: '专业团队现场安装调试' },
            { step: 4, title: '启动仪式', desc: '嘉宾共同按下启动按钮' }
          ]
        }
      });
    }
  } catch (error) {
    console.error('获取业务详情失败:', error.message);
    const fallbackId = req.params.id;
    res.json({
      code: 200,
      message: '获取成功（使用默认数据）',
      data: {
        _id: fallbackId,
        title: '业务详情',
        description: '这是默认的业务介绍内容',
        images: [],
        props: [],
        flowSteps: []
      }
    });
  }
});

// 获取联系方式
router.get('/contact', async (req, res) => {
  try {
    let contact = await Contact.findOne();
    
    // 如果有记录但缺少字段，自动修复
    if (contact) {
      const contactObj = contact.toObject();
      const updateData = {};
      if (!contactObj.hasOwnProperty('logo')) updateData.logo = '';
      if (!contactObj.hasOwnProperty('qrCode')) updateData.qrCode = '';
      if (!contactObj.hasOwnProperty('bgMusic')) updateData.bgMusic = '';
      
      if (Object.keys(updateData).length > 0) {
        console.log('检测到缺少字段，正在自动修复...', Object.keys(updateData));
        contact = await Contact.findByIdAndUpdate(
          contact._id,
          { $set: updateData },
          { new: true }
        );
        console.log('✓ 修复完成！');
      }
    }
    
    // 根据当前请求的host动态替换URL的域名
    if (contact && contact.toObject) {
      contact = contact.toObject();
      const protocol = req.protocol;
      const host = req.get('host');
      
      // 替换logo的域名
      if (contact.logo) {
        contact.logo = contact.logo.replace(/^https?:\/\/[^/]+/, `${protocol}://${host}`);
      }
      
      // 替换qrCode的域名
      if (contact.qrCode) {
        contact.qrCode = contact.qrCode.replace(/^https?:\/\/[^/]+/, `${protocol}://${host}`);
      }
      
      // 替换bgMusic的域名
      if (contact.bgMusic) {
        contact.bgMusic = contact.bgMusic.replace(/^https?:\/\/[^/]+/, `${protocol}://${host}`);
      }
    }
    
    res.json({
      code: 200,
      message: '获取成功',
      data: contact || defaultContact
    });
  } catch (err) {
    res.json({
      code: 500,
      message: '获取失败',
      data: defaultContact
    });
  }
});

// 临时修复路由 - 添加logo字段
router.get('/fix-contact', async (req, res) => {
  try {
    let contact = await Contact.findOne();
    
    if (contact) {
      const contactObj = contact.toObject();
      console.log('当前记录字段:', Object.keys(contactObj));
      
      const updateData = {};
      if (!contactObj.hasOwnProperty('logo')) updateData.logo = '';
      if (!contactObj.hasOwnProperty('qrCode')) updateData.qrCode = '';
      
      if (Object.keys(updateData).length > 0) {
        console.log('正在添加字段:', Object.keys(updateData));
        contact = await Contact.findByIdAndUpdate(
          contact._id, 
          { $set: updateData }, 
          { new: true }
        );
        res.json({ 
          code: 200, 
          message: '修复成功！', 
          data: contact 
        });
      } else {
        res.json({ 
          code: 200, 
          message: '字段已存在，无需修复', 
          data: contact 
        });
      }
    } else {
      res.json({ code: 404, message: '没有找到记录' });
    }
  } catch (err) {
    res.json({ code: 500, message: '修复失败', error: err.message });
  }
});

module.exports = router;