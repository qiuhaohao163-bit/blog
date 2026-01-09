<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { Cation, publishBlog } from '@/api/index.api';
import { getUserInfo } from '@/api/index.api';
import { ElMessage } from 'element-plus';

const router = useRouter();

// 当前用户ID
const user_id = ref('');
// 博客标题
const blogTitle = ref('');
// 博客内容
const blogContent = ref('');
// 分类列表
const categories = ref([]);
// 选中的分类
const selectedCategory = ref('');
// Quill编辑器实例
const quillRef = ref(null);
const quillInstance = ref(null);

// 初始化Quill编辑器
const initQuill = () => {
  if (quillRef.value) {
    quillInstance.value = new Quill(quillRef.value, {
      theme: 'snow',
      placeholder: '开始编写你的博客...',
      modules: {
        toolbar: [
          ['bold', 'italic', 'underline', 'strike'],
          ['blockquote', 'code-block'],
          [{ 'header': 1 }, { 'header': 2 }],
          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
          [{ 'script': 'sub'}, { 'script': 'super' }],
          [{ 'indent': '-1'}, { 'indent': '+1' }],
          [{ 'direction': 'rtl' }],
          [{ 'size': ['small', false, 'large', 'huge'] }],
          [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
          [{ 'color': [] }, { 'background': [] }],
          [{ 'font': [] }],
          [{ 'align': [] }],
          ['clean', 'link', 'image', 'video']
        ]
      },
      formats: [
        'bold', 'italic', 'underline', 'strike',
        'blockquote', 'code-block',
        'header', 'list', 'script', 'indent',
        'direction', 'size', 'color', 'background',
        'font', 'align', 'link', 'image', 'video'
      ]
    });
  }
};

// 获取分类列表
const getCategories = async () => {
  try {
    const res = await Cation();
    if (res.data.code === 200) {
      categories.value = res.data.data;
    }
  } catch (error) {
    console.error('获取分类失败:', error);
  }
};

// 发布博客
const handlePublishBlog = async () => {
  if (!blogTitle.value.trim()) {
    ElMessage.warning('请输入博客标题');
    return;
  }
  
  if (!quillInstance.value) return;
  
  const htmlContent = quillInstance.value.root.innerHTML;
  const textContent = quillInstance.value.getText().trim();
  
  if (!textContent) {
    ElMessage.warning('请输入博客内容');
    return;
  }
  
  try {
    const res = await publishBlog({
      user_id: user_id.value,
      title: blogTitle.value,
      content: htmlContent,
      category: selectedCategory.value
    });
    
    if (res.data.code === 200) {
      ElMessage.success('博客发布成功');
      
      // 清除本地草稿
      localStorage.removeItem('blog_draft');
      
      // 跳转到首页
      router.push('/');
    } else {
      ElMessage.error(res.data.msg || '博客发布失败');
    }
  } catch (error) {
    console.error('博客发布失败:', error);
    ElMessage.error('博客发布失败，请稍后重试');
  }
};

// 保存草稿
const saveDraft = () => {
  if (!quillInstance.value) return;
  
  const htmlContent = quillInstance.value.root.innerHTML;
  
  // 保存到本地存储作为草稿
  localStorage.setItem('blog_draft', JSON.stringify({
    title: blogTitle.value,
    content: htmlContent,
    category: selectedCategory.value,
    saveTime: new Date().toISOString()
  }));
  
  console.log('草稿保存成功');
};

// 加载草稿
const loadDraft = () => {
  const draft = localStorage.getItem('blog_draft');
  if (draft) {
    const parsedDraft = JSON.parse(draft);
    blogTitle.value = parsedDraft.title || '';
    selectedCategory.value = parsedDraft.category || '';
    
    // 在编辑器初始化后设置内容
    nextTick(() => {
      if (quillInstance.value) {
        quillInstance.value.root.innerHTML = parsedDraft.content || '';
      }
    });
  }
};

onMounted(async () => {
  try {
    // 获取用户信息
    const userRes = await getUserInfo();
    if (userRes.data.code === 200) {
      user_id.value = userRes.data.data.user_id;
    } else {
      ElMessage.warning('获取用户信息失败，请重新登录');
      // 跳转到登录页
      router.push('/login');
      return;
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
    ElMessage.error('获取用户信息失败，请重新登录');
    // 跳转到登录页
    router.push('/login');
    return;
  }
  
  // 获取分类列表
  await getCategories();
  
  // 初始化Quill编辑器
  await nextTick();
  initQuill();
  
  // 加载草稿
  loadDraft();
});
</script>

<template>
  <div class="blog-editor-container">
    <div class="editor-header">
      <h1>博客编辑</h1>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="saveDraft">保存草稿</button>
        <button class="btn btn-primary" @click="handlePublishBlog">发布博客</button>
      </div>
    </div>
    
    <div class="editor-main">
      <!-- 博客标题 -->
      <div class="form-group">
        <label for="blog-title">博客标题</label>
        <input 
          type="text" 
          id="blog-title" 
          v-model="blogTitle" 
          placeholder="请输入博客标题"
          class="title-input"
        >
      </div>
      
      <!-- 分类选择 -->
      <div class="form-group">
        <label for="blog-category">分类</label>
        <select 
          id="blog-category" 
          v-model="selectedCategory"
          class="category-select"
        >
          <option value="">请选择分类</option>
          <option 
            v-for="category in categories" 
            :key="category.id" 
            :value="category.id"
          >
            {{ category.name }}
          </option>
        </select>
      </div>
      
      <!-- 博客内容编辑器 -->
      <div class="form-group">
        <label for="blog-content">博客内容</label>
        <div class="quill-editor-container">
          <div ref="quillRef" class="quill-editor"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.blog-editor-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e8e8e8;
}

.editor-header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background-color: #096dd9;
  color: #fff;
}

.btn-primary:hover {
  background-color: #085abc;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #666;
  border: 1px solid #d9d9d9;
}

.btn-secondary:hover {
  background-color: #e8e8e8;
}

.editor-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.title-input {
  padding: 12px 16px;
  font-size: 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  outline: none;
  transition: all 0.3s;
}

.title-input:focus {
  border-color: #096dd9;
  box-shadow: 0 0 0 2px rgba(9, 109, 217, 0.1);
}

.category-select {
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  outline: none;
  transition: all 0.3s;
  background-color: #fff;
}

.category-select:focus {
  border-color: #096dd9;
  box-shadow: 0 0 0 2px rgba(9, 109, 217, 0.1);
}

.quill-editor-container {
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  overflow: hidden;
  min-height: 400px;
}

.quill-editor {
  min-height: 400px;
}

.ql-editor {
  min-height: 400px;
  font-size: 16px;
  line-height: 1.6;
}
</style>