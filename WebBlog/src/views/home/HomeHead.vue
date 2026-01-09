<script setup>
    import { ref, onMounted } from 'vue'
  import { Initialization } from '@/api/index.api'
  const uname = ref('匿名')
  const isLogin = ref(false) // 登录状态

  // 页面加载时获取用户信息
  onMounted(async () => {
    console.log('===== HomeHead组件已挂载 =====')
    try {
      // 检查是否有token
      const token = localStorage.getItem('access_token')
      const userInfo = localStorage.getItem('user_info')
      console.log('Token存在:', !!token)
      console.log('Token值:', token)
      console.log('UserInfo存在:', !!userInfo)
      
      if (!token) {
        console.log('没有token，保持匿名状态')
        return // 没有token，不请求用户信息
      }

      // 调用初始页面请求获取用户信息
      console.log('开始请求用户信息...')
      const response = await Initialization()
      console.log('用户信息响应:', response.data)
      
      if (response.data.code === 200) {
        // 将author表中的name字段赋值给uname
        uname.value = response.data.data.uname
        isLogin.value = true // 设置为已登录状态
        console.log('登录成功，用户名:', uname.value)
      } else {
        console.log('响应码不是200:', response.data.code)
        isLogin.value = false
      }
    } catch (error) {
      console.error('===== 获取用户信息失败 =====')
      console.error('错误对象:', error)
      console.error('错误状态码:', error.response?.status)
      console.error('错误数据:', error.response?.data)
      console.error('请求配置:', error.config)
      
      // 如果是401错误，说明token无效
      if (error.response?.status === 401) {
        console.error('⚠️ Token无效或过期！拦截器将处理跳转')
      }
      
      // 如果是404错误，说明用户不存在，清除本地存储
      if (error.response?.status === 404) {
        console.error('⚠️ 用户不存在！清除本地token')
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user_info')
      }
      
      // 如果未登录或token无效，保持默认的'匿名'
      isLogin.value = false
    }
  })
</script>

<template>
    <div class="head">
        <!-- 菜单主键 -->
        <div class="menu">
          <!-- 左侧图标 -->
          <div class="menu-left">
            <div class="logo">博客网</div>
          </div>
          
          <!-- 中间导航 -->
          <div class="menu-center">
            <div class="nav-item">会员</div>
            <div class="nav-item">众包</div>
            <div class="nav-item">新闻</div>
            <div class="nav-item">博问</div>
            <div class="nav-item">闪存</div>
            <div class="nav-item">班级</div>
            <div class="nav-item">帮助中心</div>
            <div class="nav-item dropdown">▼</div>
          </div>
          
          <!-- 右侧搜索和登录 -->
          <div class="menu-right">
            <div class="search-box">
              <input type="text" placeholder="搜索" class="search-input">
              <button class="search-btn">🔍</button>
            </div>
            <!-- 根据登录状态显示不同内容 -->
            <template v-if="isLogin">
              <div class="user-info">
                <router-link class="username" to="/user">{{ uname }}</router-link>
              </div>
            </template>
            <template v-else>
              <div class="login-area">
                <router-link class="register-link" to="/register">注册</router-link>
                <router-link class="login-link" to="/login">登录</router-link>
              </div>
            </template>
          </div>
        </div>
    </div>
</template>

<style scoped>
/* 头部样式 */
  .head {
    width: 100%;
    height: 60px;
    background-color: white;
    border-bottom: 2px solid #000;
  }
  
  .bottom {
    width: 100%;
    height: 60px;
    background-color: #567af2;
  }
  
  /* 菜单容器 */
  .menu {
    height: 100%;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    background-color: white;
  }
  
  /* 左侧logo */
  .menu-left {
    display: flex;
    align-items: center;
  }
  
  /* Logo样式 */
  .logo {
    font-size: 24px;
    font-weight: bold;
    color: #000;
    font-family: 'Microsoft YaHei', sans-serif;
  }
  
  /* 中间导航 */
  .menu-center {
    display: flex;
    align-items: center;
    gap: 20px;
    flex: 1;
    margin-left: 30px;
  }
  
  /* 导航项基础样式 */
  .nav-item {
    color: #000;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s ease;
    padding: 5px 0;
  }
  
  /* 导航项悬停效果 */
  .nav-item:hover {
    color: #096dd9;
  }
  
  /* 特殊导航项（红色） */
  .nav-item.special {
    color: #e53935;
  }
  
  /* 特殊项悬停效果 */
  .nav-item.special:hover {
    color: #c62828;
  }
  
  /* 右侧区域 */
  .menu-right {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  
  /* 标语样式 */
  .slogan {
    font-size: 14px;
    color: #666;
  }
  
  /* 搜索框容器 */
  .search-box {
    display: flex;
    align-items: center;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    overflow: hidden;
    height: 32px;
  }
  
  /* 搜索输入框 */
  .search-input {
    width: 180px;
    height: 100%;
    padding: 0 10px;
    border: none;
    outline: none;
    font-size: 14px;
    background-color: white;
  }
  
  /* 搜索按钮 */
  .search-btn {
    height: 100%;
    padding: 0 10px;
    border: none;
    background-color: #f0f0f0;
    cursor: pointer;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s ease;
  }
  
  /* 搜索按钮悬停效果 */
  .search-btn:hover {
    background-color: #e0e0e0;
  }
  
  /* 登录注册区域 */
  .login-area {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  
  /* 注册链接 */
  .register-link {
    color: #096dd9;
    font-size: 14px;
    cursor: pointer;
    transition: color 0.2s ease;
  }
  
  /* 注册链接悬停效果 */
  .register-link:hover {
    text-decoration: underline;
  }
  
  /* 登录链接 */
  .login-link {
    color: #000;
    font-size: 14px;
    cursor: pointer;
    font-weight: 500;
    transition: color 0.2s ease;
  }
  
  /* 登录链接悬停效果 */
  .login-link:hover {
    color: #096dd9;
    text-decoration: underline;
  }
  
  /* 用户信息样式 */
  .user-info {
    margin-left: 10px;
  }
  
  /* 用户名样式 */
  .username {
    color: #096dd9;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s ease;
  }
  
  /* 用户名悬停效果 */
  .username:hover {
    color: #0050b3;
    text-decoration: underline;
  }
</style>