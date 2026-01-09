<script setup>
import { ref, computed, onMounted, nextTick} from 'vue';
import { postBlogDetails, LikeBolg, getUserInfo, getCommentsList, submitComment } from '@/api/index.api'
import { useRoute, useRouter } from 'vue-router';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
const route = useRoute();
const router = useRouter();
// 当前用户id
const user_id = ref()
// 当前用户信息
const currentUser = ref({
  name: '',
  profile: ''
})
// 获取博客ID
const blogId = ref(route.params.id);
// 评论编辑器实例
const quillRef = ref(null);
const quillInstance = ref(null);
// 评论内容
const commentContent = ref('');

// 博客数据
const blogData = ref({
  title: '',
  blog_article: '',
  comment: 0,
  like: 0,
  release_time: '',
  update_time: '',
  view: 0,
  author: {
    id :'',
    name: '',
    profile: '',
    bio: ''
  }
});

// 模拟评论数据
const comments = ref([
  {
    id: 1,
    user: {
      name: '读者小明',
      avatar: 'https://picsum.photos/id/1012/48/48'
    },
    content: '这篇文章写得非常好，让我对 Composition API 有了更深入的理解！',
    create_time: '2025-12-10 16:00:00',
    likes: 5
  },
  {
    id: 2,
    user: {
      name: '前端爱好者',
      avatar: 'https://picsum.photos/id/1013/48/48'
    },
    content: '感谢分享，期待更多关于 Vue 3 的文章！',
    create_time: '2025-12-10 16:30:00',
    likes: 3
  }
]);

// 计算属性：格式化发布时间
const formattedReleaseTime = computed(() => {
  return blogData.value.release_time ? new Date(blogData.value.release_time).toLocaleString() : '';
});

// 计算属性：格式化更新时间
const formattedUpdateTime = computed(() => {
  return blogData.value.update_time ? new Date(blogData.value.update_time).toLocaleString() : '';
});
// 判断变量
const clickLikeCount = ref(0)
// 点赞功能
const handleLike = async () => {
  // 判断当前用户是否是文章作者，如果是则禁止点赞
  if (user_id.value === blogData.value.author.id) {
    console.log('不能给自己的文章点赞');
    return;
  }
  
  clickLikeCount.value++
  const isOddClick = clickLikeCount.value % 2 === 1
  const data = {
      user_id: user_id.value,
      blog_id: Number(blogId.value),
      is_cancel: isOddClick ? 1 : 0 // 奇数次=1（点赞），偶数次=0（取消）
    };
  console.log(data);  
  try {
    const res = await LikeBolg(data);
    if (res.data.code === 200) {
      console.log(res.data.data);
      // 更新博客点赞数
      blogData.value.like = res.data.data.like_count;
    }
  } catch (error) {
    console.error('点赞请求失败:', error);
  }
};

// 评论点赞功能
const handleCommentLike = (commentId) => {
  const comment = comments.value.find(c => c.id === commentId);
  if (comment) {
    comment.likes++;
  }
};

// 初始化Quill编辑器
const initQuill = () => {
  if (quillRef.value) {
    quillInstance.value = new Quill(quillRef.value, {
      theme: 'snow',
      placeholder: '写下你的评论...',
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
          ['clean']
        ]
      },
      formats: [
        'bold', 'italic', 'underline', 'strike',
        'blockquote', 'code-block',
        'header', 'list', 'script', 'indent',
        'direction', 'size', 'color', 'background',
        'font', 'align'
      ]
    });
  }
};

// 获取评论列表
const getComments = async () => {
  try {
    const res = await getCommentsList({ blog_id: blogId.value });
    if (res.data.code === 200) {
      comments.value = res.data.data;
    }
  } catch (error) {
    console.error('获取评论失败:', error);
  }
};

// 提交评论
const handleSubmitComment = async () => {
  if (!quillInstance.value) return;
  
  // 获取编辑器内容
  const htmlContent = quillInstance.value.root.innerHTML;
  const textContent = quillInstance.value.getText().trim();
  
  if (!textContent) {
    console.log('评论内容不能为空');
    return;
  }
  
  try {
    const res = await submitComment({
      user_id: user_id.value,
      blog_id: Number(blogId.value),
      content: htmlContent
    });
    
    if (res.data.code === 200) {
      // 更新评论列表
      await getComments();
      // 更新博客评论数
      blogData.value.comment = res.data.data.comment_count;
      // 清空编辑器
      quillInstance.value.root.innerHTML = '';
      
      console.log('评论提交成功');
    }
  } catch (error) {
    console.error('评论提交失败:', error);
  }
};

// 返回首页功能
const handleBack = () => {
  router.push('/');
};
onMounted(async()=>{
    console.log('挂载组件');
    const id = {
        'id': blogId.value
    }
    const res = await postBlogDetails(id)
    if (res.data.code === 200){
        console.log(res.data.data);
        blogData.value = res.data.data
        console.log(blogData);
        
    }
    const userres = await getUserInfo ()
    user_id.value = userres.data.data.user_id;
    // 获取用户信息
    if (userres.data.code === 200) {
      currentUser.value.name = userres.data.data.name || '';
      currentUser.value.profile = userres.data.data.profile || '';
    }
    
    // 初始化评论列表
    await getComments();
    
    // 初始化Quill编辑器
    await nextTick();
    initQuill();
    
})</script>

<template>
  <div class="blog-retails-container">
    <!-- 博客头部 -->
    <div class="blog-header">
      <h1 class="blog-title">{{ blogData.title }}</h1>
      
      <!-- 作者信息 -->
      <div class="author-info">
        <img :src="blogData.author.profile || 'https://picsum.photos/id/1005/100/100'" alt="作者头像" class="author-avatar">
        <div class="author-details">
          <div class="author-name">{{ blogData.author.name }}</div>
          <div class="author-bio">{{ blogData.author.bio || '暂无简介' }}</div>
        </div>
        <div class="blog-meta">
          <span class="meta-item">
            <i class="icon-time"></i> {{ formattedReleaseTime }}
          </span>
          <span v-if="blogData.release_time !== blogData.update_time" class="meta-item updated">
            <i class="icon-update"></i> 更新于 {{ formattedUpdateTime }}
          </span>
        </div>
      </div>
      
      <!-- 博客分类和标签 -->
      <div class="blog-categories-tags" v-if="blogData.category || blogData.tags">
        <div class="category" v-if="blogData.category">
          <span class="label">分类：</span>
          <span class="value">{{ blogData.category }}</span>
        </div>
        <div class="tags" v-if="blogData.tags && blogData.tags.length">
          <span class="label">标签：</span>
          <span 
            v-for="tag in blogData.tags" 
            :key="tag" 
            class="tag-item"
          >
            {{ tag }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- 博客统计信息 -->
    <div class="blog-stats">
      <div class="stat-item">
        <i class="icon-view"></i> {{ blogData.view }} 阅读
      </div>
      <div class="stat-item">
        <i class="icon-like"></i> {{ blogData.like }} 点赞
      </div>
      <div class="stat-item">
        <i class="icon-comment"></i> {{ blogData.comment }} 评论
      </div>
    </div>
    
    <!-- 博客内容 -->
    <div class="blog-content" v-html="blogData.blog_article"></div>
    
    <!-- 操作按钮 -->
    <div class="blog-actions">
      <button 
        class="action-btn like-btn" 
        @click="handleLike"
        :disabled="user_id === blogData.author.id"
        :class="{ 'disabled-btn': user_id === blogData.author.id }"
      >
        <i class="icon-like"></i> {{ user_id === blogData.author.id ? '点赞' : `点赞 (${blogData.like})` }}
      </button>
      <button class="action-btn comment-btn">
        <i class="icon-comment"></i> 写评论
      </button>
      <button class="action-btn share-btn">
        <i class="icon-share"></i> 分享
      </button>
    </div>
    
    <!-- 评论区 -->
    <div class="comments-section">
      <h2 class="comments-title">评论区 ({{ blogData.comment }})</h2>
      
      <!-- 评论输入框 -->
      <div class="comment-input-section">
        <img :src="currentUser.profile || 'https://picsum.photos/id/1027/48/48'" alt="当前用户" class="user-avatar">
        <div class="quill-container">
          <div ref="quillRef" class="quill-editor"></div>
        </div>
        <button class="submit-comment-btn" @click="handleSubmitComment">发表评论</button>
      </div>
      
      <!-- 评论列表 -->
      <div class="comments-list">
        <div 
          v-for="comment in comments" 
          :key="comment.id" 
          class="comment-item"
        >
          <img :src="comment.user.avatar" alt="用户头像" class="comment-user-avatar">
          <div class="comment-content">
            <div class="comment-header">
              <div class="comment-user-name">{{ comment.user.name }}</div>
              <div class="comment-time">{{ comment.create_time }}</div>
            </div>
            <div class="comment-text" v-html="comment.content"></div>
            <div class="comment-actions">
              <button 
                class="comment-like-btn" 
                @click="handleCommentLike(comment.id)"
              >
                <i class="icon-like"></i> {{ comment.likes }}
              </button>
              <button class="comment-reply-btn">
                <i class="icon-reply"></i> 回复
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 返回按钮 -->
    <div class="back-button-container">
      <button class="back-button" @click="handleBack">
        <i class="icon-back"></i> 返回首页
      </button>
    </div>
  </div>
</template>

<style scoped>
.blog-retails-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  background-color: #fff;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 博客标题 */
.blog-title {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 20px;
  line-height: 1.3;
  text-align: center;
}

/* 作者信息 */
.author-info {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e8e8e8;
}

.author-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 16px;
  flex-shrink: 0;
}

.author-details {
  flex: 1;
  min-width: 0;
}

.author-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.author-bio {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.blog-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-item.updated {
  color: #096dd9;
}

/* 分类和标签 */
.blog-categories-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e8e8e8;
  font-size: 14px;
}

.category, .tags {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  color: #999;
  font-weight: 500;
}

.value, .tag-item {
  color: #096dd9;
}

.tag-item {
  background-color: #f0f5ff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
}

/* 博客统计 */
.blog-stats {
  display: flex;
  gap: 30px;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #fafafa;
  border-radius: 8px;
  font-size: 14px;
  color: #666;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 博客内容 */
.blog-content {
  margin-bottom: 40px;
  font-size: 16px;
  line-height: 1.8;
  color: #333;
}

.blog-content h2 {
  font-size: 22px;
  font-weight: bold;
  margin: 30px 0 15px 0;
  color: #222;
  padding-bottom: 10px;
  border-bottom: 1px solid #e8e8e8;
}

.blog-content h3 {
  font-size: 20px;
  font-weight: bold;
  margin: 25px 0 12px 0;
  color: #333;
}

.blog-content p {
  margin-bottom: 16px;
  text-align: justify;
}

.blog-content ul, .blog-content ol {
  margin-bottom: 16px;
  padding-left: 24px;
}

.blog-content li {
  margin-bottom: 8px;
}

.blog-content pre {
  background-color: #f6f8fa;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin-bottom: 16px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
}

.blog-content code {
  background-color: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
}

.blog-content pre code {
  background-color: transparent;
  padding: 0;
  border-radius: 0;
}

/* 操作按钮 */
.blog-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 40px;
  padding-top: 20px;
  border-top: 1px solid #e8e8e8;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background-color: #fff;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn:hover {
  border-color: #096dd9;
  color: #096dd9;
  background-color: #f0f5ff;
}

.action-btn.like-btn:hover {
  border-color: #ff4d4f;
  color: #ff4d4f;
  background-color: #fff1f0;
}

/* 禁用状态按钮样式 */
.action-btn.disabled-btn {
  background-color: #f5f5f5;
  border-color: #d9d9d9;
  color: #999;
  cursor: not-allowed;
}

.action-btn.disabled-btn:hover {
  background-color: #f5f5f5;
  border-color: #d9d9d9;
  color: #999;
  cursor: not-allowed;
}

/* 评论区 */
.comments-section {
  margin-bottom: 40px;
}

.comments-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #333;
}

/* 评论输入区 */
.comment-input-section {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  align-items: flex-start;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.quill-container {
  flex: 1;
  min-height: 100px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  overflow: hidden;
}

.quill-editor {
  min-height: 100px;
}

.ql-editor {
  min-height: 100px;
  font-size: 14px;
  line-height: 1.5;
}

.submit-comment-btn {
  padding: 10px 24px;
  background-color: #096dd9;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
  align-self: flex-end;
  margin-top: auto;
}

.submit-comment-btn:hover {
  background-color: #085abc;
}

/* 评论列表 */
.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.comment-user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.comment-user-name {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.comment-time {
  font-size: 12px;
  color: #999;
}

.comment-text {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  margin-bottom: 8px;
  word-break: break-word;
}

.comment-actions {
  display: flex;
  gap: 20px;
  font-size: 12px;
}

.comment-like-btn, .comment-reply-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 0;
  transition: all 0.3s;
}

.comment-like-btn:hover, .comment-reply-btn:hover {
  color: #096dd9;
}

.comment-like-btn:hover {
  color: #ff4d4f;
}

/* 返回按钮 */
.back-button-container {
  text-align: center;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #e8e8e8;
}

.back-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 24px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background-color: #fff;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.back-button:hover {
  border-color: #096dd9;
  color: #096dd9;
  background-color: #f0f5ff;
}

/* 图标样式 */
.icon-time::before { content: "🕒"; }
.icon-update::before { content: "🔄"; }
.icon-view::before { content: "👁"; }
.icon-like::before { content: "👍"; }
.icon-comment::before { content: "💬"; }
.icon-share::before { content: "📤"; }
.icon-reply::before { content: "↩"; }
</style>