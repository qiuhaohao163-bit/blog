<script setup>
    import HomeHead from '@/views/home/HomeHead.vue';
    import { ref, onMounted, computed } from 'vue';
    import { useRoute } from 'vue-router';
    import { postUserInfo, postBlogList, followUser, unfollowUser, getFollowStatus} from '@/api/index.api'
    import { ElMessage } from 'element-plus';
    // 获取路由实例
    const route = useRoute()
    // 当前用户
    const userId = ref(route.params.id)
    // 用户信息
    const userInfo = ref({});
    // 获取个人博客
    const userPosts = ref({})
    // 关注状态
    const isFollowing = ref(false)
    // 分页
    const handleCurrentChange = (val) => {
    console.log('当前页码：', val)
    currentPage.value = val
    }
    
    // 关注用户
    const handleFollow = async () => {
        try {
            const data = {
                followee_id: userId.value,
                remark: ''
            }
            const res = await followUser(data)
            if (res.data.code === 200 || res.data.code === 201) {
                ElMessage.success(res.data.msg || '关注成功');
                // 更新本地粉丝数
                if (userInfo.value.followers) {
                    userInfo.value.followers += 1;
                } else {
                    userInfo.value.followers = 1;
                }
                // 更新关注状态
                isFollowing.value = true
            }
        } catch (error) {
            console.error('关注失败:', error);
            ElMessage.error('关注失败，请稍后重试');
        }
    }
    
    // 取消关注用户
    const handleUnfollow = async () => {
        try {
            const res = await unfollowUser(userId.value)
            if (res.data.code === 200) {
                ElMessage.success(res.data.msg || '取消关注成功');
                // 更新本地粉丝数
                if (userInfo.value.followers > 0) {
                    userInfo.value.followers -= 1;
                }
                // 更新关注状态
                isFollowing.value = false
            }
        } catch (error) {
            console.error('取消关注失败:', error);
            ElMessage.error('取消关注失败，请稍后重试');
        }
    }
    
    const currentPage = ref(1)
    const pageSize = ref(3)
    const total = ref(0)
    
    // 提取第一段p标签内容并去除HTML标签的函数
    const extractFirstParagraph = (htmlContent) => {
        if (!htmlContent) return '';
        
        // 首先使用正则表达式提取第一个p标签内容
        const match = htmlContent.match(/<p[^>]*>(.*?)<\/p>/i);
        if (!match) return '';
        
        // 去除提取内容中的所有HTML标签
        const textContent = match[1].replace(/<[^>]*>/g, '');
        
        return textContent;
    };
    
    // 计算属性：根据当前页码和每页大小筛选文章
    const showPosts = computed(() => {
        if (!Array.isArray(userPosts.value)) {
            return []
        }
        const startIndex = (currentPage.value - 1) * pageSize.value
        const endIndex = startIndex + pageSize.value
        return userPosts.value.slice(startIndex, endIndex)
    })
    
    onMounted(async()=>{
        console.log(userId);
        
        console.log('组件挂载');
        try{
            // 获取信息
            const id = {
                'id':userId.value
            }
            const res = await postUserInfo(id)
                if(res.data.code === 200){
                    userInfo.value = res.data.data
                }
                
            // 获取关注状态
            try {
                const statusRes = await getFollowStatus(userId.value)
                if (statusRes.data.code === 200) {
                    isFollowing.value = statusRes.data.data.is_following || false
                }
            } catch (statusError) {
                console.error('获取关注状态失败:', statusError);
                // 失败时默认为未关注
                isFollowing.value = false
            }
                
            // 获取文章
            const data = {
                user_id: userId.value
            }
            const response = await postBlogList(data)
            if(response.data.code===200){
                userPosts.value = response.data.data
                total.value = userPosts.value.length
                console.log(response.data.data);
                
            }

        }catch (error) {
        console.error('API请求失败:', error);
        }
            
        
    })
</script>

<template>
    <div class="user-page">
        <HomeHead/>
        <div class="personal">
            <!-- 左侧个人信息 -->
            <div class="l">
                <div class="user-card">
                    <div class="avatar-container">
                        <img 
                        :src="userInfo.avatar || 'https://picsum.photos/id/1/100/100'" 
                        alt="用户头像" 
                        :class="['avatar']" 
                        style="cursor: pointer;"
                        >
                    </div>
                    <div class="user-info">
                        <h2 class="username">{{ userInfo.uname }}</h2>
                        <p class="bio">{{ userInfo.bio }}</p>
                        <div class="stats">
                            <div class="stat-item">
                                <span class="stat-number">{{ userInfo.posts }}</span>
                                <span class="stat-label">文章</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">{{ userInfo.following }}</span>
                                <span class="stat-label">关注</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">{{ userInfo.followers }}</span>
                                <span class="stat-label">粉丝</span>
                            </div>
                        </div>
                        <button 
                            :class="['follow-btn', isFollowing ? 'following' : '']" 
                            @click="isFollowing ? handleUnfollow() : handleFollow()"
                        >
                            {{ isFollowing ? '已关注' : '关注' }}
                        </button>
                    </div>
                </div>
                
                <div class="user-sidebar">
                    <div class="sidebar-section">
                        <h3>个人标签</h3>
                        <div class="tags">
                            <span class="tag">Vue</span>
                            <span class="tag">JavaScript</span>
                            <span class="tag">前端开发</span>
                            <span class="tag">React</span>
                        </div>
                    </div>
                    
                    <div class="sidebar-section">
                        <h3>最近动态</h3>
                        <div class="activity-item">
                            <span class="activity-text">发布了新文章</span>
                            <span class="activity-date">2小时前</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-text">关注了新用户</span>
                            <span class="activity-date">1天前</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 右侧内容区 -->
            <div class="r">
                <div class="content-tabs">
                    <div class="tab active">文章</div>
                    <div class="tab">点赞</div>
                    <div class="tab">足迹</div>
                </div>
                
                <div class="posts-container">
                    <div 
                        class="post-item" 
                        v-for="post in showPosts" 
                        :key="post.id"
                    >
                        <div class="post-header">
                            <h3 class="post-title">{{ post.title }}</h3>
                            <div class="post-meta">
                                <span class="post-date">{{ post.create_time }}</span>
                                <span class="post-stats">
                                    <i class="icon-view"></i> {{ post.browse }}
                                    <i class="icon-like"></i> {{ post.like }}
                                </span>
                            </div>
                        </div>
                        <div class="post-content">{{ extractFirstParagraph(post.content) }}</div>
                        <div class="post-footer">
                            <button class="post-btn">阅读全文</button>
                        </div>
                    </div>
                    <!-- 分页器 -->
                    <div style="margin-top: 20px; text-align: center;">
                    <el-pagination
                        @current-change="handleCurrentChange" 
                        :current-page="currentPage"        
                        :page-size="pageSize"                
                        :total="total"                       
                        layout="total, prev, pager, next"     
                    />
                </div>
                </div>
                
            </div>
        </div>
    </div>
</template>

<style scoped>
.user-page {
    min-height: 100vh;
    background-color: #f5f5f5;
}

.personal {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 20px;
    margin: 2% auto;
    width: 70%;
    max-width: 1200px;
}

/* 左侧样式 */
.l {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.user-card {
    background-color: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    text-align: center;
}

.avatar-container {
    margin-bottom: 15px;
}

.avatar {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #42b983;
}

.username {
    font-size: 20px;
    font-weight: bold;
    margin: 10px 0;
    color: #333;
}

.bio {
    color: #666;
    margin-bottom: 20px;
    line-height: 1.5;
}

.stats {
    display: flex;
    justify-content: space-around;
    margin-bottom: 20px;
    padding: 15px 0;
    border-top: 1px solid #eee;
    border-bottom: 1px solid #eee;
}

.stat-item {
    text-align: center;
}

.stat-number {
    display: block;
    font-size: 18px;
    font-weight: bold;
    color: #42b983;
}

.stat-label {
    font-size: 14px;
    color: #999;
}

.follow-btn {
    background-color: #42b983;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 20px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
}

.follow-btn:hover {
    background-color: #3aa876;
    transform: translateY(-2px);
}

.follow-btn.following {
    background-color: #909399;
    color: white;
}

.follow-btn.following:hover {
    background-color: #73767a;
    transform: translateY(-2px);
}

.user-sidebar {
    background-color: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.sidebar-section {
    margin-bottom: 20px;
}

.sidebar-section h3 {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
    color: #333;
    border-bottom: 2px solid #42b983;
    padding-bottom: 5px;
    display: inline-block;
}

.tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.tag {
    background-color: #f0f9ff;
    color: #096dd9;
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.3s;
}

.tag:hover {
    background-color: #e6f7ff;
    transform: translateY(-1px);
}

.activity-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
    border-bottom: none;
}

.activity-text {
    color: #666;
    font-size: 14px;
}

.activity-date {
    color: #999;
    font-size: 12px;
}

/* 右侧样式 */
.r {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.content-tabs {
    display: flex;
    background-color: white;
    border-radius: 8px;
    padding: 10px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.tab {
    flex: 1;
    text-align: center;
    padding: 10px;
    cursor: pointer;
    color: #666;
    font-weight: 500;
    border-radius: 6px;
    transition: all 0.3s;
}

.tab:hover {
    color: #42b983;
}

.tab.active {
    background-color: #42b983;
    color: white;
}

.posts-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.post-item {
    background-color: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    transition: all 0.3s;
}

.post-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.15);
}

.post-header {
    margin-bottom: 15px;
}

.post-title {
    font-size: 18px;
    font-weight: bold;
    color: #333;
    margin-bottom: 10px;
    cursor: pointer;
    transition: color 0.3s;
}

.post-title:hover {
    color: #42b983;
}

.post-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #999;
    font-size: 14px;
}

.post-stats {
    display: flex;
    gap: 15px;
}

.post-stats i {
    margin-right: 5px;
}

.icon-view::before {
    content: "👁";
}

.icon-like::before {
    content: "👍";
}

.post-content {
    color: #666;
    line-height: 1.6;
    margin-bottom: 20px;
    font-size: 14px;
}

.post-footer {
    text-align: right;
}

.post-btn {
    background-color: transparent;
    color: #42b983;
    border: 1px solid #42b983;
    padding: 8px 16px;
    border-radius: 16px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.3s;
}

.post-btn:hover {
    background-color: #42b983;
    color: white;
}

.pagination {
    display: flex;
    justify-content: center;
    gap: 8px;
    background-color: white;
    border-radius: 8px;
    padding: 15px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.page-btn {
    background-color: transparent;
    color: #666;
    border: 1px solid #ddd;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
}

.page-btn:hover {
    border-color: #42b983;
    color: #42b983;
}

.page-btn.active {
    background-color: #42b983;
    color: white;
    border-color: #42b983;
}
.mask {
    background-color: #908b8b;
    opacity: 0.7;
    /* border: 2px solid red; */
}
</style>