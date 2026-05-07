/**
 * 文件上传路由
 * src/routes/upload.js
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../../uploads');
const subDirs = ['images', 'videos', 'audio'];
subDirs.forEach(subDir => {
  const dir = path.join(uploadDir, subDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 配置存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subDir = 'images';
    
    // 根据文件类型自动选择目录
    if (file.mimetype.startsWith('audio/')) {
      subDir = 'audio';
    } else if (file.mimetype.startsWith('video/')) {
      subDir = 'videos';
    }
    
    // 允许通过查询参数覆盖
    if (req.query.type) {
      subDir = req.query.type;
    }
    
    const targetDir = path.join(uploadDir, subDir);
    
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

// 文件过滤器 - 图片
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的图片类型'), false);
  }
};

// 文件过滤器 - 视频和音频
const mediaFileFilter = (req, file, cb) => {
  const allowedTypes = [
    'video/mp4', 'video/webm', 'video/ogg',
    'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3', 'audio/x-wav', 'audio/x-mpeg', 'audio/mp3'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的媒体类型'), false);
  }
};

const imageUpload = multer({ 
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

const mediaUpload = multer({ 
  storage,
  fileFilter: mediaFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

router.post('/image', imageUpload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 400, message: '请选择文件' });
  }
  
  const filePath = `/uploads/images/${req.file.filename}`;
  const protocol = req.protocol;
  const host = req.get('host');
  const fullUrl = `${protocol}://${host}${filePath}`;
  
  res.json({
    code: 200,
    message: '上传成功',
    data: { url: fullUrl }
  });
});

router.post('/video', mediaUpload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 400, message: '请选择文件' });
  }
  
  const filePath = `/uploads/videos/${req.file.filename}`;
  const protocol = req.protocol;
  const host = req.get('host');
  const fullUrl = `${protocol}://${host}${filePath}`;
  
  res.json({
    code: 200,
    message: '上传成功',
    data: { url: fullUrl }
  });
});

router.post('/audio', mediaUpload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 400, message: '请选择文件' });
  }
  
  const filePath = `/uploads/audio/${req.file.filename}`;
  const protocol = req.protocol;
  const host = req.get('host');
  const fullUrl = `${protocol}://${host}${filePath}`;
  
  res.json({
    code: 200,
    message: '上传成功',
    data: { url: fullUrl }
  });
});

router.post('/images', imageUpload.array('files', 9), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.json({ code: 400, message: '请选择文件' });
  }
  
  const protocol = req.protocol;
  const host = req.get('host');
  const urls = req.files.map(file => {
    const filePath = `/uploads/images/${file.filename}`;
    return `${protocol}://${host}${filePath}`;
  });
  
  res.json({
    code: 200,
    message: '上传成功',
    data: { urls }
  });
});

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.json({ code: 400, message: err.message });
  }
  if (err) {
    return res.json({ code: 400, message: err.message });
  }
  next();
});

module.exports = router;