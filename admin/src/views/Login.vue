<template>
  <div class="login-container">
    <div class="login-box">
      <!-- 装饰元素 -->
      <div class="decoration top-left"></div>
      <div class="decoration top-right"></div>
      
      <div class="login-header">
        <h1>微动文化</h1>
        <p>互动道具管理系统</p>
        <div class="divider"></div>
      </div>
      
      <el-form ref="formRef" :model="form" :rules="rules" class="login-form">
        <el-form-item prop="username">
          <el-input 
            v-model="form.username" 
            placeholder="请输入用户名"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码"
            prefix-icon="Lock"
            size="large"
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            size="large" 
            :loading="loading" 
            class="login-btn"
            @click="handleLogin"
          >
            登 录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-footer">
        <p>默认账号：admin / admin123</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: 'admin123'
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  
  loading.value = true
  
  try {
    const res = await axios.post('/api/admin/login', form)
    
    if (res.data.code === 200) {
      localStorage.setItem('admin_token', res.data.data.token)
      localStorage.setItem('admin_info', JSON.stringify(res.data.data.admin))
      
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } else {
      ElMessage.error(res.data.message || '登录失败')
    }
  } catch (error) {
    ElMessage.error('登录失败，请检查网络')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FAFAF8 0%, #FFF9F0 100%);
}

.login-box {
  width: 400px;
  padding: 48px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(201, 57, 59, 0.1);
  position: relative;
}

.decoration {
  position: absolute;
  width: 60px;
  height: 60px;
  border: 2px solid var(--el-color-primary);
  opacity: 0.3;
}

.decoration.top-left {
  top: 20px;
  left: 20px;
  border-right: none;
  border-bottom: none;
}

.decoration.top-right {
  top: 20px;
  right: 20px;
  border-left: none;
  border-bottom: none;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h1 {
  font-size: 28px;
  color: var(--el-color-primary);
  letter-spacing: 4px;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 14px;
  color: #2C3E50;
}

.divider {
  width: 80px;
  height: 3px;
  background: linear-gradient(90deg, transparent, #D4A84B, transparent);
  margin: 16px auto 0;
}

.login-form {
  margin-top: 24px;
}

.login-btn {
  width: 100%;
  letter-spacing: 8px;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  color: #999;
  font-size: 12px;
}
</style>
