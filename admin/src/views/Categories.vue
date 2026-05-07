<template>
  <div class="categories-page">
    <!-- 操作栏 -->
    <div class="action-bar">
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        添加分类
      </el-button>
    </div>
    
    <!-- 分类列表 -->
    <div class="category-list">
      <el-table :data="categories" border stripe>
        <el-table-column label="封面图" width="100">
          <template #default="{ row }">
            <el-image 
              v-if="row.coverImage" 
              :src="getImageUrl(row.coverImage)" 
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 8px;"
              :preview-src-list="[getImageUrl(row.coverImage)]"
            />
            <div v-else class="cover-placeholder-small">无图</div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="order" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'online' ? 'success' : 'info'">
              {{ row.status === 'online' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="子业务数量" width="100">
          <template #default="{ row }">
            {{ getChildCount(row._id) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEditDialog(row)">编辑</el-button>
            <el-button type="primary" link @click="openChildrenDialog(row)">子业务</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 添加/编辑弹窗 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑分类' : '添加分类'" 
      width="600px"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" rows="3" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="封面图片" prop="coverImage">
          <div class="cover-upload">
            <el-upload
              :action="uploadUrl"
              :headers="{ Authorization: getToken() }"
              :show-file-list="false"
              :on-success="handleUploadSuccess"
              :before-upload="beforeUpload"
              accept="image/*"
            >
              <div v-if="form.coverImage" class="cover-preview">
                <el-image :src="getImageUrl(form.coverImage)" fit="cover" />
                <div class="cover-mask">
                  <el-icon><Delete /></el-icon>
                </div>
              </div>
              <div v-else class="cover-placeholder">
                <el-icon :size="32"><Plus /></el-icon>
                <span>上传封面图</span>
              </div>
            </el-upload>
            <span class="cover-tip">建议尺寸：400x300 像素，支持 JPG/PNG</span>
          </div>
        </el-form-item>
        <el-form-item label="排序" prop="order">
          <el-input-number v-model="form.order" :min="0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="online">启用</el-radio>
            <el-radio label="draft">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 子业务管理弹窗 - 从Service表读取 -->
    <el-dialog v-model="childrenDialogVisible" title="子业务管理" width="900px">
      <div class="children-header">
        <el-button type="primary" size="small" @click="goToAddService">
          <el-icon><Plus /></el-icon>
          新建子业务
        </el-button>
        <el-button type="success" size="small" @click="loadServicesForCategory">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <span class="child-tip">（子业务数据来自业务管理，可在业务管理中编辑完整内容）</span>
      </div>
      
      <!-- 未关联业务的提示 -->
      <el-alert v-if="!currentCategoryId" title="请先选择一个分类" type="info" :closable="false" style="margin-bottom: 16px;" />
      
      <el-table :data="currentServices" border size="small" v-loading="servicesLoading">
        <el-table-column prop="title" label="业务标题" min-width="120" />
        <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
        <el-table-column prop="props" label="道具数" width="70" align="center">
          <template #default="{ row }">
            {{ row.props?.length || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="flowSteps" label="流程数" width="70" align="center">
          <template #default="{ row }">
            {{ row.flowSteps?.length || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="order" label="排序" width="70" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'online' ? 'success' : 'info'" size="small">
              {{ row.status === 'online' ? '已上线' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="editServiceInNewTab(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="unlinkService(row)">移除关联</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 未关联的业务列表 -->
      <div v-if="unlinkedServices.length > 0" class="unlinked-section">
        <h4>未关联到当前分类的业务（可添加关联）</h4>
        <div class="unlinked-list">
          <div v-for="s in unlinkedServices" :key="s._id" class="unlinked-item">
            <span class="unlinked-title">{{ s.title }}</span>
            <el-button type="primary" size="small" @click="linkService(s)">+ 关联到此分类</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import request from '../utils/request'

const router = useRouter()
const categories = ref([])
const allServices = ref([])
const servicesLoading = ref(false)
const dialogVisible = ref(false)
const childrenDialogVisible = ref(false)
const isEdit = ref(false)
const currentCategoryId = ref('')

// 上传地址 - 后端接口是 /api/upload/image
const uploadUrl = (import.meta.env.VITE_API_URL || '') + '/api/upload/image'
const API_BASE = import.meta.env.VITE_API_URL || ''

// 获取图片完整URL
const getImageUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return API_BASE + path
}

// 获取token - 与 request.js 保持一致
const getToken = () => {
  return localStorage.getItem('admin_token') || ''
}

const formRef = ref()
const form = reactive({
  name: '',
  description: '',
  coverImage: '',
  order: 0,
  status: 'online'
})

const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
}

// 上传成功
const handleUploadSuccess = (res) => {
  if (res.code === 200) {
    // 后端返回 data: { url: '/uploads/images/xxx.jpg' }
    form.coverImage = res.data?.url || res.data
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(res.message || '上传失败')
  }
}

// 上传前检查
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }
  return true
}

// 加载分类数据
const loadCategories = async () => {
  try {
    const res = await request.get('/api/admin/categories')
    if (res.data.code === 200) {
      categories.value = res.data.data
    }
  } catch (error) {
    ElMessage.error('加载分类失败')
  }
}

// 加载所有业务
const loadAllServices = async () => {
  try {
    const res = await request.get('/api/admin/services', { params: { page: 1, pageSize: 500 } })
    if (res.data.code === 200) {
      allServices.value = res.data.data.list || []
    }
  } catch (error) {
    console.error('加载业务失败', error)
  }
}

// 获取分类下的子业务数量
const getChildCount = (categoryId) => {
  const catId = String(categoryId || '')
  return allServices.value.filter(s => String(s.categoryId || '') === catId).length
}

// 当前分类下的业务列表
const currentServices = ref([])

// 未关联到当前分类的业务
const unlinkedServices = ref([])

// 打开子业务弹窗 - 从 Service 表加载
const openChildrenDialog = async (row) => {
  currentCategoryId.value = row._id
  await loadServicesForCategory()
  childrenDialogVisible.value = true
}

// 加载当前分类下的业务
const loadServicesForCategory = async () => {
  servicesLoading.value = true
  try {
    await loadAllServices()
    // 将 categoryId 和 currentCategoryId 都转为字符串进行比较
    const catId = String(currentCategoryId.value)
    console.log('=== 子业务加载调试 ===')
    console.log('当前分类ID:', catId)
    console.log('所有业务数量:', allServices.value.length)
    if (allServices.value.length > 0) {
      console.log('第一条业务的 categoryId:', allServices.value[0].categoryId, typeof allServices.value[0].categoryId)
    }
    
    currentServices.value = allServices.value.filter(s => String(s.categoryId || '') === catId)
    console.log('匹配到的业务数量:', currentServices.value.length)
    
    // 未关联的业务：没有 categoryId 或 categoryId 不匹配当前分类
    unlinkedServices.value = allServices.value.filter(s => 
      !s.categoryId || String(s.categoryId) !== catId
    )
  } catch (error) {
    console.error('加载业务列表失败', error)
    ElMessage.error('加载业务列表失败')
  } finally {
    servicesLoading.value = false
  }
}

// 去业务管理添加
const goToAddService = () => {
  router.push('/service-edit')
}

// 在新标签页编辑业务
const editServiceInNewTab = (row) => {
  router.push({ path: '/service-edit', query: { id: row._id } })
}

// 移除关联（清除 categoryId）
const unlinkService = async (row) => {
  try {
    await request.put(`/api/admin/services/${row._id}`, { categoryId: '' })
    ElMessage.success('已移除关联')
    await loadServicesForCategory()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 关联到当前分类
const linkService = async (row) => {
  try {
    await request.put(`/api/admin/services/${row._id}`, { categoryId: String(currentCategoryId.value) })
    ElMessage.success('已关联到当前分类')
    await loadServicesForCategory()
  } catch (error) {
    ElMessage.error('关联失败')
  }
}

// 打开添加弹窗
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(form, {
    _id: undefined,
    name: '',
    description: '',
    coverImage: '',
    order: categories.value.length,
    status: 'online'
  })
  dialogVisible.value = true
}

// 打开编辑弹窗
const openEditDialog = (row) => {
  isEdit.value = true
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  
  try {
    const url = isEdit.value ? `/api/admin/categories/${form._id}` : '/api/admin/categories'
    const method = isEdit.value ? 'put' : 'post'
    
    const res = await request({ method, url, data: form })
    
    if (res.data.code === 200) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadCategories()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败: ' + (error.message || '网络错误'))
  }
}

// 删除分类
const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该分类吗？', '提示', { type: 'warning' })
    .then(async () => {
      try {
        await request.delete(`/api/admin/categories/${row._id}`)
        ElMessage.success('删除成功')
        loadCategories()
      } catch (error) {
        ElMessage.error('删除失败')
      }
    }).catch(() => {})
}

onMounted(() => {
  loadCategories()
  loadAllServices()
})
</script>

<style scoped>
.categories-page { padding: 20px; }
.action-bar { margin-bottom: 20px; }
.color-tip { margin-left: 12px; font-size: 12px; color: #999; }
.children-header { margin-bottom: 16px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.child-tip { font-size: 12px; color: #999; }
.unlinked-section { margin-top: 20px; padding-top: 16px; border-top: 1px dashed #ddd; }
.unlinked-section h4 { font-size: 14px; color: #666; margin-bottom: 12px; }
.unlinked-list { display: flex; flex-direction: column; gap: 8px; }
.unlinked-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: #f5f5f5; border-radius: 4px; }
.unlinked-title { font-size: 14px; color: #333; }

/* 封面图相关样式 */
.cover-placeholder-small {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #999;
}

.cover-upload {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cover-upload :deep(.el-upload) {
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.3s;
}

.cover-upload :deep(.el-upload:hover) {
  border-color: #C9393B;
}

.cover-placeholder {
  width: 200px;
  height: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  background: #fafafa;
}

.cover-placeholder span {
  margin-top: 8px;
  font-size: 14px;
}

.cover-preview {
  position: relative;
  width: 200px;
  height: 150px;
}

.cover-preview .el-image {
  width: 100%;
  height: 100%;
}

.cover-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  color: #fff;
  font-size: 24px;
}

.cover-preview:hover .cover-mask {
  opacity: 1;
}

.cover-tip {
  font-size: 12px;
  color: #999;
}
</style>
