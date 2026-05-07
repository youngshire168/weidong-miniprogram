/**
 * axios 统一请求实例
 * - 自动附加 Authorization Token
 * - 401 自动跳转登录页
 * - 统一错误处理
 */

import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const request = axios.create({
  baseURL: '/',
  timeout: 10000
})

// 请求拦截器：自动带 Token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：统一处理 401
request.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_info')
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
    } else if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
      ElMessage.error('服务器连接失败，请检查后端服务是否启动')
    }
    return Promise.reject(error)
  }
)

export default request
