<template>
  <div class="themes-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>主题管理</span>
          <div class="header-actions">
            <el-button @click="initThemes">
              <el-icon><Refresh /></el-icon>
              初始化预设主题
            </el-button>
          </div>
        </div>
      </template>

      <div class="themes-grid">
        <div
          v-for="theme in themes"
          :key="theme._id"
          class="theme-card"
          :class="{ 'is-active': theme.isDefault }"
        >
          <!-- 主题预览 -->
          <div
            class="theme-preview"
            :style="{ background: theme.colors.backgroundGradient || theme.colors.background }"
          >
            <div class="preview-header" :style="{ background: theme.colors.primary }">
              <!-- 显示实际Logo或占位符 -->
              <img 
                v-if="theme.logo" 
                :src="theme.logo" 
                class="preview-logo-img"
                @error="(e) => e.target.style.display = 'none'"
              />
              <div v-else class="preview-logo" :style="{ background: theme.colors.accent }">微</div>
            </div>
            <div class="preview-content">
              <div
                class="preview-card"
                :style="{ background: theme.colors.cardBackground }"
              >
                <div
                  class="preview-icon"
                  :style="{ background: theme.gradients ? theme.gradients[0] : theme.colors.primary }"
                ></div>
                <div class="preview-text">
                  <div
                    class="preview-title"
                    :style="{ background: theme.gradients ? theme.gradients[0] : theme.colors.primary }"
                  ></div>
                  <div class="preview-desc" :style="{ background: theme.colors.border }"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 主题信息 -->
          <div class="theme-info">
            <div class="theme-name">
              <span class="theme-icon">{{ theme.icon }}</span>
              <span>{{ theme.name }}</span>
              <el-tag v-if="theme.isDefault" type="success" size="small">使用中</el-tag>
            </div>
            <div class="theme-desc">{{ theme.description }}</div>
            <div class="theme-slogan" v-if="theme.slogan">"{{ theme.slogan }}"</div>
            <!-- Logo预览 -->
            <div class="theme-logo-preview" v-if="theme.logo">
              <span class="logo-label">Logo:</span>
              <img :src="theme.logo" class="logo-thumb" @error="(e) => e.target.parentElement.style.display = 'none'" />
            </div>
            <div class="theme-colors">
              <span
                class="color-dot"
                v-for="(color, key) in [theme.colors.primary, theme.colors.accent, theme.colors.background]"
                :key="key"
                :style="{ background: color }"
                :title="color"
              ></span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="theme-action">
            <el-button
              :type="theme.isDefault ? 'success' : 'primary'"
              size="small"
              @click="openEditDialog(theme)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              v-if="!theme.isDefault"
              type="primary"
              size="small"
              @click="activateTheme(theme)"
            >
              激活此主题
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 编辑主题对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="`编辑主题 - ${currentTheme?.name}`"
      width="500px"
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="Logo图片">
          <div class="logo-upload-wrapper">
            <el-image 
              v-if="editForm.logo" 
              :src="editForm.logo" 
              class="logo-preview"
              fit="contain"
            />
            <el-upload
              :action="uploadUrl"
              :headers="uploadHeaders"
              :show-file-list="false"
              :on-success="handleLogoSuccess"
              accept="image/*"
            >
              <el-button type="primary" plain>
                <el-icon><Upload /></el-icon>
                {{ editForm.logo ? '更换Logo' : '上传Logo' }}
              </el-button>
            </el-upload>
            <el-button 
              v-if="editForm.logo" 
              type="danger" 
              plain 
              @click="editForm.logo = ''"
            >
              删除
            </el-button>
          </div>
          <div class="form-tip">建议尺寸：200x200像素，支持PNG、JPG格式</div>
        </el-form-item>
        
        <el-form-item label="品牌标语">
          <el-input 
            v-model="editForm.slogan" 
            placeholder="请输入品牌标语"
            maxlength="30"
            show-word-limit
          />
          <div class="form-tip">小程序首页显示的标语，如"专业互动道具服务商"</div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTheme" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 实时预览说明 -->
    <el-card class="tips-card">
      <template #header>
        <span>💡 说明</span>
      </template>
      <ul class="tips-list">
        <li>点击「编辑」按钮可上传Logo和设置品牌标语</li>
        <li>点击「激活此主题」按钮即可切换小程序前端风格</li>
        <li>主题切换后，用户刷新小程序即可看到新风格</li>
        <li>预设 4 种主题风格：国潮风、商务蓝、清新绿、活力橙</li>
        <li>Logo建议尺寸 200x200，支持PNG透明背景图片效果更佳</li>
      </ul>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const themes = ref([])
const loading = ref(false)
const editDialogVisible = ref(false)
const currentTheme = ref(null)
const saving = ref(false)

const uploadUrl = '/api/upload/image'
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`
}))

const editForm = reactive({
  logo: '',
  slogan: ''
})

// 获取所有主题
const fetchThemes = async () => {
  loading.value = true
  try {
    const res = await request.get('/api/themes')
    if (res.data.code === 200) {
      themes.value = res.data.data
    }
  } catch (error) {
    console.error('获取主题失败:', error)
    ElMessage.error('获取主题列表失败')
  } finally {
    loading.value = false
  }
}

// 打开编辑对话框
const openEditDialog = (theme) => {
  currentTheme.value = theme
  editForm.logo = theme.logo || ''
  editForm.slogan = theme.slogan || ''
  editDialogVisible.value = true
}

// Logo上传成功
const handleLogoSuccess = (res) => {
  if (res.code === 200) {
    editForm.logo = res.data.url
    ElMessage.success('Logo上传成功')
  }
}

// 保存主题设置
const saveTheme = async () => {
  saving.value = true
  try {
    const res = await request.put(`/api/themes/${currentTheme.value._id}`, {
      logo: editForm.logo,
      slogan: editForm.slogan
    })
    
    if (res.data.code === 200) {
      ElMessage.success('保存成功')
      editDialogVisible.value = false
      await fetchThemes()
    } else {
      ElMessage.error('保存失败')
    }
  } catch (error) {
    console.error('保存主题失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// 激活主题
const activateTheme = async (theme) => {
  if (theme.isDefault) return

  try {
    await ElMessageBox.confirm(
      `确定要切换到「${theme.name}」主题吗？`,
      '切换主题',
      {
        confirmButtonText: '确定切换',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await request.post(`/api/themes/${theme._id}/activate`)

    if (res.data.code === 200) {
      ElMessage.success(`已切换到「${theme.name}」主题`)
      await fetchThemes()
    } else {
      ElMessage.error('切换失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('激活主题失败:', error)
      ElMessage.error('激活主题失败')
    }
  }
}

// 初始化预设主题
const initThemes = async () => {
  try {
    await ElMessageBox.confirm(
      '这将初始化/重置所有预设主题，继续吗？',
      '初始化主题',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await request.post('/api/themes/init')

    if (res.data.code === 200) {
      ElMessage.success('主题初始化成功')
      await fetchThemes()
    } else {
      ElMessage.error('初始化失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('初始化主题失败:', error)
      ElMessage.error('初始化主题失败')
    }
  }
}

onMounted(() => {
  fetchThemes()
})
</script>

<style scoped>
.themes-container {
  max-width: 1400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.themes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  padding: 10px;
}

.theme-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #e8e8e8;
  transition: all 0.3s;
}

.theme-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

.theme-card.is-active {
  border-color: #67c23a;
  box-shadow: 0 0 0 3px rgba(103, 194, 58, 0.2);
}

/* 主题预览 */
.theme-preview {
  height: 200px;
  padding: 12px;
  position: relative;
}

.preview-header {
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  margin-bottom: 12px;
}

.preview-logo {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-logo-img {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  object-fit: contain;
  background: rgba(255,255,255,0.2);
}

.preview-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.preview-card {
  border-radius: 8px;
  padding: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
}

.preview-text {
  flex: 1;
  min-width: 0;
}

.preview-title {
  height: 10px;
  border-radius: 4px;
  margin-bottom: 6px;
  width: 80%;
}

.preview-desc {
  height: 8px;
  border-radius: 4px;
  width: 100%;
}

/* 主题信息 */
.theme-info {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.theme-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.theme-icon {
  font-size: 20px;
}

.theme-desc {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
  line-height: 1.5;
}

.theme-slogan {
  font-size: 12px;
  color: #999;
  font-style: italic;
  margin-bottom: 8px;
}

.theme-logo-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.logo-label {
  font-size: 12px;
  color: #666;
}

.logo-thumb {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: contain;
  border: 1px solid #eee;
}

.theme-colors {
  display: flex;
  gap: 8px;
}

.color-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* 操作按钮 */
.theme-action {
  padding: 12px 16px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 8px;
}

/* Logo上传 */
.logo-upload-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-preview {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  border: 1px solid #eee;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
  line-height: 1.4;
}

/* 提示卡片 */
.tips-card {
  margin-top: 24px;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  color: #666;
  line-height: 2;
}

.tips-list li {
  list-style: disc;
}
</style>
