<template>
  <div class="services-page">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <div class="search-item">
        <span class="label">分类：</span>
        <el-select v-model="searchForm.categoryId" placeholder="请选择" clearable>
          <el-option 
            v-for="cat in categories" 
            :key="cat._id" 
            :label="cat.name" 
            :value="cat._id" 
          />
        </el-select>
      </div>
      <div class="search-item">
        <span class="label">关键词：</span>
        <el-input v-model="searchForm.keyword" placeholder="请输入标题" clearable />
      </div>
      <el-button type="primary" @click="loadServices">搜索</el-button>
      <el-button @click="resetSearch">重置</el-button>
    </div>
    
    <!-- 操作栏 -->
    <div class="action-bar">
      <el-button type="primary" @click="$router.push('/service-edit')">
        <el-icon><Plus /></el-icon>
        添加业务
      </el-button>
    </div>
    
    <!-- 列表 -->
    <el-table :data="services" border stripe v-loading="loading">
      <el-table-column prop="title" label="标题" min-width="150" />
      <el-table-column prop="categoryId" label="分类" width="120">
        <template #default="{ row }">
          {{ getCategoryName(row.categoryId) }}
        </template>
      </el-table-column>
      <el-table-column prop="images" label="图片" width="100">
        <template #default="{ row }">
          <el-image 
            v-if="row.images?.length" 
            :src="row.images[0]" 
            :preview-src-list="row.images"
            fit="cover"
            style="width: 60px; height: 60px; border-radius: 4px;"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 'online' ? 'success' : 'info'">
            {{ row.status === 'online' ? '已上线' : '草稿' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="order" label="排序" width="80" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.pageSize"
      :total="pagination.total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      @size-change="loadServices"
      @current-change="loadServices"
      style="margin-top: 20px; justify-content: flex-end;"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import request from '../utils/request'

const router = useRouter()
const loading = ref(false)
const services = ref([])
const categories = ref([])

const searchForm = reactive({
  categoryId: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 加载分类
const loadCategories = async () => {
  try {
    const res = await request.get('/api/admin/categories')
    if (res.data.code === 200) {
      categories.value = res.data.data
    }
  } catch (error) {
    console.log('加载分类失败')
  }
}

// 加载业务列表
const loadServices = async () => {
  loading.value = true
  try {
    const res = await request.get('/api/admin/services', {
      params: {
        categoryId: searchForm.categoryId,
        page: pagination.page,
        pageSize: pagination.pageSize
      }
    })
    if (res.data.code === 200) {
      services.value = res.data.data.list
      pagination.total = res.data.data.total
    }
  } catch (error) {
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.categoryId = ''
  searchForm.keyword = ''
  pagination.page = 1
  loadServices()
}

// 获取分类名称
const getCategoryName = (id) => {
  const cat = categories.value.find(c => c._id === id)
  return cat?.name || '-'
}

// 编辑
const handleEdit = (row) => {
  router.push({ path: '/service-edit', query: { id: row._id } })
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该业务吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await request.delete(`/api/admin/services/${row._id}`)
      ElMessage.success('删除成功')
      loadServices()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

onMounted(() => {
  loadCategories()
  loadServices()
})
</script>

<style scoped>
.services-page {
  padding: 20px;
}

.search-bar {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.search-item {
  display: flex;
  align-items: center;
}

.search-item .label {
  margin-right: 8px;
  color: #666;
  white-space: nowrap;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
