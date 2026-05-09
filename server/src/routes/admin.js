/**
 * 管理后台API路由
 * src/routes/admin.js
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Service = require('../models/Service');
const Contact = require('../models/Contact');
const Admin = require('../models/Admin');

// JWT密钥（生产环境应从环境变量读取）
const JWT_SECRET = process.env.JWT_SECRET || 'weidong-tech-secret-key';

// 辅助函数：规范化 ObjectId
function normalizeObjectId(value) {
  if (!value) return value;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    if (value._id) return normalizeObjectId(value._id);
    if (value.$oid) return value.$oid;
    if (value.toString) return value.toString();
  }
  return value;
}

// 辅助函数：规范化请求体中的所有 ObjectId 字段
function normalizeRequestBody(body) {
  if (!body || typeof body !== 'object') return body;
  const normalized = {};
  for (const key in body) {
    if (key === 'categoryId' || key === 'parentId' || key === '_id' || key.endsWith('Id')) {
      normalized[key] = normalizeObjectId(body[key]);
    } else if (Array.isArray(body[key])) {
      normalized[key] = body[key].map(item => {
        if (item && typeof item === 'object' && (item.categoryId || item.parentId)) {
          return {
            ...item,
            categoryId: normalizeObjectId(item.categoryId),
            parentId: normalizeObjectId(item.parentId)
          };
        }
        return item;
      });
    } else {
      normalized[key] = body[key];
    }
  }
  return normalized;
}

// 认证中间件
const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: '登录已过期' });
  }
};

// 管理员登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.json({ code: 400, message: '用户名和密码不能为空' });
    }
    
    // 查找管理员
    let admin = await Admin.findOne({ username, status: 'active' });
    
    // 如果没有管理员，创建默认管理员
    if (!admin) {
      admin = await Admin.create({
        username: 'admin',
        password: 'admin123',
        nickname: '管理员',
        role: 'super_admin'
      });
    }
    
    // 验证密码
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.json({ code: 400, message: '密码错误' });
    }
    
    // 生成Token
    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        admin: {
          id: admin._id,
          username: admin.username,
          nickname: admin.nickname,
          role: admin.role
        }
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.json({ code: 500, message: '登录失败' });
  }
});

// ========== 分类管理 ==========

// 获取所有分类
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const categories = await Category.find().sort({ order: 1 });
    res.json({ code: 200, message: '获取成功', data: categories });
  } catch (error) {
    res.json({ code: 500, message: '获取失败' });
  }
});

// 创建分类
router.post('/categories', authMiddleware, async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.json({ code: 200, message: '创建成功', data: category });
  } catch (error) {
    res.json({ code: 500, message: '创建失败' });
  }
});

// 更新分类
router.put('/categories/:id', authMiddleware, async (req, res) => {
  try {
    const updateData = normalizeRequestBody(req.body);
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    res.json({ code: 200, message: '更新成功', data: category });
  } catch (error) {
    console.error('更新分类失败:', error);
    res.json({ code: 500, message: '更新失败' });
  }
});

// 删除分类
router.delete('/categories/:id', authMiddleware, async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ code: 200, message: '删除成功' });
  } catch (error) {
    res.json({ code: 500, message: '删除失败' });
  }
});

// ========== 业务详情管理 ==========

// 获取所有业务
router.get('/services', authMiddleware, async (req, res) => {
  try {
    const { categoryId, page = 1, pageSize = 20 } = req.query;
    const query = {};
    
    if (categoryId) {
      query.categoryId = categoryId;
    }
    
    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(parseInt(pageSize));
    
    res.json({
      code: 200,
      message: '获取成功',
      data: {
        list: services,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    res.json({ code: 500, message: '获取失败' });
  }
});

// 获取单个业务详情
router.get('/services/:id', authMiddleware, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.json({ code: 404, message: '业务不存在' });
    }
    res.json({ code: 200, message: '获取成功', data: service });
  } catch (error) {
    res.json({ code: 500, message: '获取失败' });
  }
});

// 创建业务
router.post('/services', authMiddleware, async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.json({ code: 200, message: '创建成功', data: service });
  } catch (error) {
    res.json({ code: 500, message: '创建失败' });
  }
});

// 更新业务
router.put('/services/:id', authMiddleware, async (req, res) => {
  try {
    const updateData = normalizeRequestBody(req.body);
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    res.json({ code: 200, message: '更新成功', data: service });
  } catch (error) {
    console.error('更新业务失败:', error);
    res.json({ code: 500, message: '更新失败' });
  }
});

// 删除业务
router.delete('/services/:id', authMiddleware, async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ code: 200, message: '删除成功' });
  } catch (error) {
    res.json({ code: 500, message: '删除失败' });
  }
});

// ========== 联系方式管理 ==========

// 获取联系方式
router.get('/contact', authMiddleware, async (req, res) => {
  try {
    let contact = await Contact.findOne();
    if (!contact) {
      contact = await Contact.create({});
    }
    res.json({ code: 200, message: '获取成功', data: contact });
  } catch (error) {
    res.json({ code: 500, message: '获取失败' });
  }
});

// 更新联系方式
router.put('/contact', authMiddleware, async (req, res) => {
  try {
    console.log('收到更新contact请求，请求体:', JSON.stringify(req.body, null, 2));
    let contact = await Contact.findOne();
    if (contact) {
      console.log('找到现有contact记录，ID:', contact._id);
      contact = await Contact.findByIdAndUpdate(contact._id, req.body, { new: true });
      console.log('更新后的contact:', JSON.stringify(contact.toObject(), null, 2));
    } else {
      console.log('未找到现有记录，创建新记录');
      contact = await Contact.create(req.body);
      console.log('创建的contact:', JSON.stringify(contact.toObject(), null, 2));
    }
    res.json({ code: 200, message: '更新成功', data: contact });
  } catch (error) {
    console.error('更新contact失败:', error);
    res.json({ code: 500, message: '更新失败' });
  }
});

module.exports = router;
