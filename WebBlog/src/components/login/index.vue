<script setup>
import { ref } from 'vue';
import { ElMessage, ElLoading } from 'element-plus';
import * as request from '@/api/index.api';
import { useRouter } from 'vue-router';

const router = useRouter();
const username = ref('');
const password = ref(''); 

const Login = async (event) =>{
    // 阻止表单默认提交行为
    if (event) {
        event.preventDefault();
    }
    
    if (!username.value) {
        return ElMessage.warning('请输入账号');
    }
    if (!password.value) {
        return ElMessage.warning('请输入密码');
    }
    const loading = ElLoading.service({
        lock: true,
        text: '登录中...',
        background: 'rgba(0, 0, 0, 0.7)'
    });

    try{
       // 发送登录请求
       console.log('===== 开始登录请求 =====')
       const res = await request.login({
        username : username.value,
        password : password.value
       })
       console.log('登录响应:', res.data)
       
       if (res.data.code === 200){
        console.log('===== 登录成功，开始存储数据 =====')
        
        // 存储JWT token
        const accessToken = res.data.data.access
        const refreshToken = res.data.data.refresh
        const userInfo = {
            user_id: res.data.data.user_id,
            username: res.data.data.username
        }
        
        console.log('准备存储 access_token:', accessToken)
        console.log('准备存储 refresh_token:', refreshToken)
        console.log('准备存储 user_info:', userInfo)
        
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user_info', JSON.stringify(userInfo));
        
        // 验证存储是否成功
        const storedToken = localStorage.getItem('access_token')
        const storedRefresh = localStorage.getItem('refresh_token')
        const storedUserInfo = localStorage.getItem('user_info')
        
        console.log('验证存储 - access_token:', storedToken)
        console.log('验证存储 - refresh_token:', storedRefresh)
        console.log('验证存储 - user_info:', storedUserInfo)
        
        if (!storedToken || !storedUserInfo) {
            console.error('⚠️ 存储失败！')
            ElMessage.error('登录失败：数据存储异常')
            loading.close();
            return
        }
        
        console.log('✅ 数据存储成功')
        ElMessage.success('登录成功');
        
        // 关闭加载状态
        loading.close();
        
        // 监听localStorage变化（调试用）
        const originalRemoveItem = localStorage.removeItem;
        const originalClear = localStorage.clear;
        
        localStorage.removeItem = function(key) {
            console.warn('⚠️ localStorage.removeItem被调用，删除key:', key);
            console.trace('调用栈：');
            return originalRemoveItem.apply(this, arguments);
        };
        
        localStorage.clear = function() {
            console.warn('⚠️ localStorage.clear被调用');
            console.trace('调用栈：');
            return originalClear.apply(this, arguments);
        };
        
        // 延迟一小段时间确保存储完成，然后跳转
        console.log('即将跳转到首页')
        setTimeout(() => {
            console.log('执行路由跳转')
            console.log('跳转前再次验证 token:', localStorage.getItem('access_token'))
            router.push('/');
        }, 200);
       } else {
        console.log('登录失败，响应码:', res.data.code)
        loading.close();
        ElMessage.error(res.data.msg || '登录失败');
       }
    }catch (error) {
        console.error('登录异常:', error);
        const errorMsg = error.response?.data?.msg || error.message || '登录失败，请稍后重试';
        ElMessage.error(errorMsg);
        loading.close();
    }
}
</script>

<template>
  <div class="login-container">
    <h2>登录页面</h2>
    <form class="login-form" @submit="Login">
      <div class="form-item">
        <label for="username">用户名:</label>
        <input 
        type="text" 
        id="username"
        v-model="username" 
        placeholder="请输入用户名" 
        class="form-input"
        autocomplete="username">
      </div>
      <div class="form-item">
        <label for="password">密码:</label>
        <input 
        type="password" 
        id="password" 
        v-model="password"
        placeholder="请输入密码" 
        class="form-input"
        autocomplete="current-password">
      </div>
      <button type="submit" class="login-btn">登录</button>
      <div class="register-link">
        还没有账号？<router-link to="/register">去注册</router-link>
      </div>
    </form>
  </div>
</template>

<style scoped>
.login-container {
  width: 350px;
  margin: 100px auto;
  padding: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  background-color: white;
}

h2 {
  text-align: center;
  margin-bottom: 24px;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-item label {
  font-size: 14px;
  font-weight: 500;
  color: #555;
}

.form-input {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.login-btn {
  padding: 14px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 8px;
}

.login-btn:hover {
  background-color: #66b1ff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

.register-link {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #666;
}

.register-link a {
  color: #409eff;
  text-decoration: none;
  transition: color 0.3s ease;
}

.register-link a:hover {
  color: #66b1ff;
  text-decoration: underline;
}
</style>
