<template>
  <div class="contact-page">
    <el-form ref="formRef" :model="form" label-width="120px" class="form">
      <div class="form-section">
        <h3>联系方式设置</h3>
        
        <el-form-item label="联系电话">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        
        <el-form-item label="微信号">
          <el-input v-model="form.wechat" placeholder="请输入微信号" />
        </el-form-item>
        
        <el-form-item label="电子邮箱">
          <el-input v-model="form.email" placeholder="请输入电子邮箱" />
        </el-form-item>
        
        <el-form-item label="公司地址">
          <el-input v-model="form.address" placeholder="请输入公司地址" />
        </el-form-item>
        
        <el-form-item label="营业时间">
          <el-input v-model="form.businessHours" placeholder="如：周一至周日 9:00-18:00" />
        </el-form-item>
        
        <el-form-item label="公司Logo">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleLogoSuccess"
            accept="image/*"
          >
            <el-image v-if="form.logo" :src="form.logo" class="logo-preview" />
            <el-button v-else type="primary">上传Logo</el-button>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="微信二维码">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleQrSuccess"
            accept="image/*"
          >
            <el-image v-if="form.qrCode" :src="form.qrCode" class="qr-preview" />
            <el-button v-else type="primary">上传二维码</el-button>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="背景音乐">
          <div class="music-upload">
            <el-upload
              :action="audioUploadUrl"
              :headers="uploadHeaders"
              :show-file-list="false"
              :on-success="handleMusicSuccess"
              accept="audio/*"
            >
              <el-button type="primary">{{ form.bgMusic ? '更换音乐' : '上传音乐' }}</el-button>
            </el-upload>
            <div v-if="form.bgMusic" class="music-preview">
              <audio :src="form.bgMusic" controls class="audio-player" />
              <el-button type="danger" size="small" @click="form.bgMusic = ''">删除</el-button>
            </div>
            <div class="music-tip">支持mp3、wav格式，建议文件大小不超过5MB</div>
          </div>
        </el-form-item>
      </div>
      
      <div class="form-actions">
        <el-button type="primary" @click="handleSubmit" :loading="submitting">保存</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../utils/request'

const formRef = ref()
const submitting = ref(false)
const uploadUrl = '/api/upload/image'
const audioUploadUrl = '/api/upload/audio'
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`
}))

const form = reactive({
  phone: '',
  wechat: '',
  email: '',
  address: '',
  businessHours: '',
  logo: '',
  qrCode: '',
  bgMusic: ''
})

const loadData = async () => {
  const res = await request.get('/api/admin/contact')
  if (res.data.code === 200) {
    Object.assign(form, res.data.data)
  }
}

const handleLogoSuccess = (res) => {
  if (res.code === 200) {
    form.logo = res.data.url
  }
}

const handleQrSuccess = (res) => {
  if (res.code === 200) {
    form.qrCode = res.data.url
  }
}

const handleMusicSuccess = (res) => {
  if (res.code === 200) {
    form.bgMusic = res.data.url
    ElMessage.success('音乐上传成功')
  }
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const res = await request.put('/api/admin/contact', form)
    if (res.data.code === 200) {
      ElMessage.success('保存成功')
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.contact-page {
  padding: 20px;
  max-width: 700px;
}

.form {
  margin-top: 20px;
}

.form-section {
  background: #fff;
  padding: 24px;
  border-radius: 8px;
}

.form-section h3 {
  font-size: 16px;
  color: #1A1A1A;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #E8D5A3;
}

.qr-preview {
  width: 150px;
  height: 150px;
  border-radius: 8px;
}

.logo-preview {
  width: 200px;
  height: 80px;
  border-radius: 8px;
  object-fit: contain;
}

.form-actions {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.music-upload {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.music-preview {
  display: flex;
  align-items: center;
  gap: 12px;
}

.audio-player {
  height: 40px;
}

.music-tip {
  font-size: 12px;
  color: #999;
}
</style>