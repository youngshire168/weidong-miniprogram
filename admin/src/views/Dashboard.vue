<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #C9393B, #E85A5C);">
            <el-icon><Grid /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.categoryCount }}</p>
            <p class="stat-label">业务分类</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #D4A84B, #E8C06A);">
            <el-icon><Goods /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.serviceCount }}</p>
            <p class="stat-label">业务详情</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #3D8B7A, #5AA896);">
            <el-icon><Picture /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.imageCount }}</p>
            <p class="stat-label">媒体素材</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #2C3E50, #4A6580);">
            <el-icon><View /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-value">{{ stats.visitCount }}</p>
            <p class="stat-label">访问次数</p>
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 快捷操作 -->
    <div class="quick-actions card">
      <h3 class="card-title">快捷操作</h3>
      <div class="action-grid">
        <div class="action-item" @click="$router.push('/categories')">
          <el-icon><Plus /></el-icon>
          <span>添加分类</span>
        </div>
        <div class="action-item" @click="$router.push('/services')">
          <el-icon><Goods /></el-icon>
          <span>添加业务</span>
        </div>
        <div class="action-item" @click="$router.push('/contact')">
          <el-icon><Phone /></el-icon>
          <span>联系方式</span>
        </div>
        <div class="action-item" @click="openPreview">
          <el-icon><View /></el-icon>
          <span>预览小程序</span>
        </div>
      </div>
    </div>
    
    <!-- 最新业务 -->
    <div class="recent-services card">
      <h3 class="card-title">最新业务</h3>
      <el-table :data="recentServices" stripe>
        <el-table-column prop="title" label="标题" />
        <el-table-column prop="categoryId" label="分类" width="120">
          <template #default="{ row }">
            {{ getCategoryName(row.categoryId) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'online' ? 'success' : 'info'">
              {{ row.status === 'online' ? '已上线' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '../utils/request'

const stats = ref({
  categoryCount: 0,
  serviceCount: 0,
  imageCount: 0,
  visitCount: 0
})

const recentServices = ref([])

onMounted(async () => {
  try {
    const [categoryRes, serviceRes, visitRes] = await Promise.all([
      request.get('/api/admin/categories'),
      request.get('/api/admin/services'),
      request.get('/api/visit/stats')
    ])
    
    if (categoryRes.data.code === 200) {
      stats.value.categoryCount = categoryRes.data.data.length
    }
    if (serviceRes.data.code === 200) {
      stats.value.serviceCount = serviceRes.data.data.total
      recentServices.value = serviceRes.data.data.list.slice(0, 5)
    }
    // 访问次数取今日数据
    if (visitRes.data.code === 200) {
      stats.value.visitCount = visitRes.data.data.today
    }
  } catch (error) {
    console.log('获取数据失败，使用默认数据')
  }
})

const getCategoryName = (id) => {
  const names = ['启动道具', '揭幕仪式', '舞台特效', '创意互动', '庆典物料', '更多服务']
  return names[0] || '未分类'
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const openPreview = () => {
  window.open('https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html')
}
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
}

.stat-icon .el-icon {
  font-size: 28px;
  color: #fff;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #1A1A1A;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1A1A1A;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid #E8D5A3;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  background: #FAFAF8;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-item:hover {
  background: #FFF0ED;
  transform: translateY(-4px);
}

.action-item .el-icon {
  font-size: 32px;
  color: #C9393B;
  margin-bottom: 12px;
}

.action-item span {
  font-size: 14px;
  color: #333;
}
</style>
