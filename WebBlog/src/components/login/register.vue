<script setup>
import { ref } from 'vue';
import { ElMessage, ElLoading } from 'element-plus';
import api from '@/api/index.api';
import { useRouter } from 'vue-router';

const router = useRouter();

const username = ref('');
const email = ref('');
const password = ref(''); 
const confirmPassword = ref('');

// 表单提交处理
const Registration = async (event) => {
    event.preventDefault();
    
    // 表单验证
    if (!username.value) {
        return ElMessage.warning('请输入用户名');
    }
    
    if (!email.value) {
        return ElMessage.warning('请输入邮箱');
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
        return ElMessage.warning('请输入有效的邮箱地址');
    }
    
    if (!password.value) {
        return ElMessage.warning('请输入密码');
    }
    
    if (password.value.length < 6) {
        return ElMessage.warning('密码长度不能少于6位');
    }
    
    if (password.value !== confirmPassword.value) {
        return ElMessage.warning('两次输入的密码不一致');
    }
    
    // 显示加载状态
    const loading = ElLoading.service({
        lock: true,
        text: '注册中...',
        background: 'rgba(0, 0, 0, 0.7)'
    });
    
    try {
        // 发送注册请求
        const response = await api.post('/user/registration/', {
            username: username.value,
            email: email.value,
            password: password.value
        });
        
        ElMessage.success('注册成功！');
        console.log('注册成功', response.data);
        
        // 存储JWT token
        localStorage.setItem('access_token', response.data.data.access);
        localStorage.setItem('refresh_token', response.data.data.refresh);
        localStorage.setItem('user_info', JSON.stringify({
            user_id: response.data.data.user_id,
            username: response.data.data.username,
            email: response.data.data.email
        }));
        
        // 跳转到登录页面
        setTimeout(() => {
            router.push('/login');
        }, 1500);
        
    } catch (error) {
        console.error('注册失败', error);
        const errorMsg = error.response?.data?.msg || error.message || '注册失败，请稍后重试';
        ElMessage.error(errorMsg);
    } finally {
        // 关闭加载状态
        loading.close();
    }
};
</script>

<template>
  <div class="register-container">
    <h2>注册页面</h2>
    <form class="register-form" @submit="Registration">
      <div class="form-item">
        <label for="username" >用户名:</label>
        <input 
        type="text" 
        id="username"
        v-model="username" 
        placeholder="请输入用户名" 
        class="form-input"
        autocomplete="username">
      </div>
      <div class="form-item">
        <label for="email">邮箱:</label>
        <input 
        type="email" 
        id="email" 
        v-model="email" 
        placeholder="请输入邮箱" 
        class="form-input"
        autocomplete="email">
      </div>
      <div class="form-item">
        <label for="password">密码:</label>
        <input 
        type="password" 
        id="password" 
        v-model="password" 
        placeholder="请输入密码" 
        class="form-input"
        autocomplete="new-password">
      </div>
      <div class="form-item">
        <label for="confirmPassword">确认密码:</label>
        <input 
        type="password" 
        id="confirmPassword" 
        v-model="confirmPassword" 
        placeholder="请再次输入密码" 
        class="form-input"
        autocomplete="new-password">
      </div>
      <button type="submit" class="register-btn">注册</button>
      <div class="login-link">
        已有账号？<router-link to="/login">去登录</router-link>
      </div>
    </form>
  </div>
</template>

<style scoped>
.register-container {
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

.register-form {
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

.register-btn {
  padding: 14px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 8px;
}

.register-btn:hover {
  background-color: #85ce61;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.3);
}

.login-link {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #666;
}

.login-link a {
  color: #409eff;
  text-decoration: none;
  transition: color 0.3s ease;
}

.login-link a:hover {
  color: #66b1ff;
  text-decoration: underline;
}
</style>