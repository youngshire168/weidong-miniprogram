<template>
  <div class="service-edit">
    <el-page-header @back="$router.back()" :title="isEdit ? '编辑业务' : '添加业务'" />
    
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="form">
      <!-- 基本信息 -->
      <div class="form-section">
        <h3>基本信息</h3>
        
        <el-form-item label="所属分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类">
            <el-option 
              v-for="cat in categories" 
              :key="cat._id" 
              :label="cat.name" 
              :value="cat._id" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入业务标题" />
        </el-form-item>
        
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" rows="4" placeholder="请输入业务描述" />
        </el-form-item>
      </div>
      
      <!-- 媒体素材 -->
      <div class="form-section">
        <h3>媒体素材</h3>

        <el-form-item label="展示形式">
          <el-radio-group v-model="form.contentDisplay">
            <el-radio label="grid">仅宫格图</el-radio>
            <el-radio label="video">仅视频</el-radio>
            <el-radio label="mixed">视频+宫格</el-radio>
          </el-radio-group>
          <p class="tip">视频+宫格：上方展示视频，下方展示宫格图片</p>
        </el-form-item>
        
        <el-form-item label="封面图片" v-if="form.contentDisplay !== 'video'">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleCoverSuccess"
            accept="image/*"
          >
            <el-image v-if="form.coverImage" :src="form.coverImage" class="cover-preview" />
            <el-button v-else type="primary">上传封面</el-button>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="图片列表" v-if="form.contentDisplay !== 'video'">
          <div class="image-list">
            <div class="image-item" v-for="(img, index) in form.images" :key="index">
              <el-image :src="img" fit="cover" />
              <div class="image-actions">
                <el-icon @click="previewImage(index)"><ZoomIn /></el-icon>
                <el-icon @click="removeImage(index)"><Delete /></el-icon>
              </div>
            </div>
            <el-upload
              :action="uploadUrl"
              :headers="uploadHeaders"
              :show-file-list="false"
              :on-success="handleImagesSuccess"
              accept="image/*"
              multiple
            >
              <div class="upload-btn">
                <el-icon><Plus /></el-icon>
                <span>添加图片</span>
              </div>
            </el-upload>
          </div>
          <p class="tip">建议尺寸 750*750，建议上传 4/6/9 张图片以获得最佳展示效果</p>
        </el-form-item>
        
        <el-form-item label="视频" v-if="form.contentDisplay !== 'grid'">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleVideoSuccess"
            accept="video/*"
          >
            <div v-if="form.videoUrl" class="video-preview">
              <video :src="form.videoUrl" />
              <el-button type="danger" size="small" @click.stop="form.videoUrl = ''">删除</el-button>
            </div>
            <el-button v-else type="primary">上传视频</el-button>
          </el-upload>
          <p class="tip">支持 MP4 格式，建议时长 30秒以内</p>
        </el-form-item>
      </div>
      
      <!-- 道具说明 -->
      <div class="form-section">
        <h3>道具说明</h3>
        
        <div class="dynamic-list">
          <div class="list-item" v-for="(prop, index) in form.props" :key="index">
            <el-input v-model="prop.name" placeholder="道具名称" />
            <el-input v-model="prop.description" placeholder="道具描述" />
            <el-button type="danger" @click="removeProp(index)">删除</el-button>
          </div>
          <el-button type="primary" plain @click="addProp">添加道具</el-button>
        </div>
      </div>
      
      <!-- 体验流程 -->
      <div class="form-section">
        <h3>体验流程</h3>
        
        <div class="dynamic-list">
          <div class="list-item" v-for="(step, index) in form.flowSteps" :key="index">
            <el-input-number v-model="step.step" :min="1" />
            <el-input v-model="step.title" placeholder="步骤标题" />
            <el-input v-model="step.desc" placeholder="步骤描述" />
            <el-button type="danger" @click="removeStep(index)">删除</el-button>
          </div>
          <el-button type="primary" plain @click="addStep">添加步骤</el-button>
        </div>
      </div>
      
      <!-- 其他设置 -->
      <div class="form-section">
        <h3>其他设置</h3>
        
        <el-form-item label="宫格数量">
          <el-radio-group v-model="form.displayMode">
            <el-radio label="4">四宫格</el-radio>
            <el-radio label="6">六宫格</el-radio>
            <el-radio label="9">九宫格</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="排序">
          <el-input-number v-model="form.order" :min="0" />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="online">上线</el-radio>
            <el-radio label="draft">草稿</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
      
      <!-- 提交按钮 -->
      <div class="form-actions">
        <el-button @click="$router.back()">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">保存</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!(route.query.id || route.params.id))
const formRef = ref()
const submitting = ref(false)
const categories = ref([])
const uploadUrl = '/api/upload/image'
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`
}))

const form = reactive({
  categoryId: '',
  title: '',
  description: '',
  coverImage: '',
  images: [],
  videoUrl: '',
  videoCover: '',
  contentDisplay: 'grid',
  displayMode: '9',
  props: [],
  flowSteps: [],
  order: 0,
  status: 'online'
})

const rules = {
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }]
}

// 加载分类
const loadCategories = async () => {
  const res = await request.get('/api/admin/categories')
  if (res.data.code === 200) {
    categories.value = res.data.data
  }
}

// 加载详情
const loadDetail = async () => {
  const id = route.params.id || route.query.id
  if (!id) return
  
  const res = await request.get(`/api/admin/services/${id}`)
  if (res.data.code === 200) {
    const data = res.data.data
    if (data.categoryId && typeof data.categoryId === 'object' && data.categoryId._id) {
      data.categoryId = data.categoryId._id
    }
    Object.assign(form, data)
  }
}

// 封面上传成功
const handleCoverSuccess = (res) => {
  if (res.code === 200) {
    form.coverImage = res.data.url
  }
}

// 图片上传成功
const handleImagesSuccess = (res) => {
  if (res.code === 200) {
    form.images.push(res.data.url)
  }
}

// 视频上传成功
const handleVideoSuccess = (res) => {
  if (res.code === 200) {
    form.videoUrl = res.data.url
  }
}

// 删除图片
const removeImage = (index) => {
  form.images.splice(index, 1)
}

// 预览图片
const previewImage = (index) => {
  // 使用 el-image-viewer
}

// 添加道具
const addProp = () => {
  form.props.push({ name: '', description: '' })
}

// 删除道具
const removeProp = (index) => {
  form.props.splice(index, 1)
}

// 添加步骤
const addStep = () => {
  form.flowSteps.push({ step: form.flowSteps.length + 1, title: '', desc: '' })
}

// 删除步骤
const removeStep = (index) => {
  form.flowSteps.splice(index, 1)
}

// 提交
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  
  submitting.value = true
  try {
    const id = route.params.id || route.query.id
    const url = isEdit.value ? `/api/admin/services/${id}` : '/api/admin/services'
    const method = isEdit.value ? 'put' : 'post'
    
    const res = await request({
      method,
      url,
      data: form
    })
    
    if (res.data.code === 200) {
      ElMessage.success('保存成功')
      router.push('/services')
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadCategories()
  if (isEdit.value) {
    loadDetail()
  }
})
</script>

<style scoped>
.service-edit {
  padding: 20px;
}

.form {
  margin-top: 20px;
}

.form-section {
  background: #fff;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.form-section h3 {
  font-size: 16px;
  color: #1A1A1A;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #E8D5A3;
}

.cover-preview {
  width: 200px;
  height: 200px;
  border-radius: 8px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
}

.image-item .el-image {
  width: 100%;
  height: 100%;
}

.image-actions {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  opacity: 0;
  transition: opacity 0.3s;
}

.image-item:hover .image-actions {
  opacity: 1;
}

.image-actions .el-icon {
  font-size: 20px;
  color: #fff;
  cursor: pointer;
}

.upload-btn {
  width: 100px;
  height: 100px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #999;
}

.upload-btn:hover {
  border-color: #C9393B;
  color: #C9393B;
}

.video-preview {
  position: relative;
  width: 200px;
}

.video-preview video {
  width: 100%;
  border-radius: 8px;
}

.video-preview .el-button {
  position: absolute;
  top: 8px;
  right: 8px;
}

.tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.dynamic-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.list-item {
  display: flex;
  gap: 12px;
  align-items: center;
}

.list-item .el-input {
  flex: 1;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 20px;
}
</style>
