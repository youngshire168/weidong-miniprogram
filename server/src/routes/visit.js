/**
 * 访问统计路由
 * src/routes/visit.js
 */

const express = require('express');
const router = express.Router();
const VisitLog = require('../models/VisitLog');

// 记录一次访问
router.post('/log', async (req, res) => {
  try {
    const { page = 'index' } = req.body || {};
    const ip = req.ip || req.connection.remoteAddress || '';
    const userAgent = req.headers['user-agent'] || '';
    
    await VisitLog.create({
      page,
      ip,
      userAgent,
      platform: 'miniprogram'
    });
    
    res.json({ code: 200, message: 'ok' });
  } catch (error) {
    console.error('记录访问失败:', error);
    res.json({ code: 200, message: 'ok' }); // 不影响主流程
  }
});

// 获取访问统计数据（供管理后台调用）
router.get('/stats', async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // 今日访问
    const todayCount = await VisitLog.countDocuments({
      visitDate: { $gte: todayStart },
      platform: 'miniprogram'
    });
    
    // 昨日访问
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const yesterdayCount = await VisitLog.countDocuments({
      visitDate: { $gte: yesterdayStart, $lt: todayStart },
      platform: 'miniprogram'
    });
    
    // 总访问
    const totalCount = await VisitLog.countDocuments({
      platform: 'miniprogram'
    });
    
    // 近7天每日访问趋势
    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    
    const dailyStats = await VisitLog.aggregate([
      {
        $match: {
          visitDate: { $gte: sevenDaysAgo },
          platform: 'miniprogram'
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$visitDate' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      code: 200,
      message: '获取成功',
      data: {
        today: todayCount,
        yesterday: yesterdayCount,
        total: totalCount,
        daily: dailyStats
      }
    });
  } catch (error) {
    console.error('获取访问统计失败:', error);
    res.json({
      code: 200,
      message: '获取成功',
      data: { today: 0, yesterday: 0, total: 0, daily: [] }
    });
  }
});

module.exports = router;
