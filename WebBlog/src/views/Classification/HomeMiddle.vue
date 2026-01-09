<script setup>
import { ref, computed, onMounted } from 'vue';
import { BlogList, Cation, getUserInfo } from '@/api/index.api'
import { useRouter } from 'vue-router';
const router = useRouter()
    
// 2. 文章数据相关
const articleList = ref([])
const originalArticleList = ref([]) // 新增：存储原始完整数据，用于分类筛选
const currentPage = ref(1)
const pageSize = ref(3)
const total = ref(0)

// 当前用户信息
const currentUser = ref(null)
const isLoading = ref(true)
// 跳转详情页
const goToBlog = (blogId) => {
    console.log('点击文章ID:', blogId);
    
    if (!blogId) return // 加兜底，避免传递 undefined
    router.push({ path: `/blogretails/${blogId}` })
}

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

// 判断当前用户是否为博客作者
const isCurrentUserAuthor = (authorId) => {
    // 如果没有获取到当前用户信息，默认不是作者
    if (!currentUser.value) return false;
    
    // 比较当前用户ID和作者ID
    return currentUser.value.user_id === authorId;
};

// 获取作者跳转链接
const getAuthorLink = (authorId) => {
    // 如果是当前用户，跳转到自己的用户页
    if (isCurrentUserAuthor(authorId)) {
        return '/user';
    }
    // 否则跳转到作者详情页
    return `/userdetails/${authorId}`;
};

// 5. 计算属性：分页筛选数据
const showArticleList = computed(() => {
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value
    return articleList.value.slice(startIndex, endIndex)
})

// 6. 页码切换事件
const handleCurrentChange = (val) => {
    console.log('当前页码：', val)
    currentPage.value = val
}
onMounted(async()=>{
    console.log('dome组件已挂载')
    isLoading.value = true
    
    // 并行获取博客列表和当前用户信息
    try {
        const [blogRes, userRes] = await Promise.all([
            BlogList(),
            getUserInfo().catch(err => {
                console.error('获取当前用户信息失败:', err);
                return null;
            })
        ])
        
        // 处理博客列表数据
        if (blogRes && blogRes.data.code===200){
            originalArticleList.value = blogRes.data.data // 存储原始数据
            articleList.value = [...originalArticleList.value] // 初始化显示全部
            total.value = articleList.value.length
        }
        
        // 处理当前用户信息
        if (userRes && userRes.data.code===200){
            currentUser.value = userRes.data.data
        }
    } catch (error) {
        console.error('API请求失败:', error);
    } finally {
        isLoading.value = false
    }
})
</script>

<template>
<div class="article-container">
                <el-card 
                    class="article-card"
                    v-for="article in showArticleList" 
                    :key="article.id"
                    
                >
                    <router-link class="article-title" :to="'/blogretails/' + article.id">{{ article.title }}</router-link>
                    <!-- <div class="article-title" @click="goToBlog(article.id)">{{ article.title }}</div> -->
                    <div class="article-content">
                        <img :src="article.author.profile || 'https://picsum.photos/id/1/100/100'" alt="keymind" class="article-logo">
                        <div class="article-text">{{ extractFirstParagraph(article.blog_article) }}</div>
                    </div>
                    <div class="article-footer">
                        <router-link class="article-author" :to="getAuthorLink(article.author.author_id)" >{{ article.author.author_name }}</router-link>
                        <!-- <div class="article-author">{{ article.author.author_name }}</div> -->
                        <div class="article-time">{{ article.release_time }}</div>
                        <div class="article-stats">
                            <span class="stat-item">
                                <i class="icon-comment"></i> {{ article.comment }}
                            </span>
                            <span class="stat-item">
                                <i class="icon-like"></i> {{ article.like }}
                            </span>
                            <span class="stat-item">
                                <i class="icon-view"></i> {{ article.view }}
                            </span>
                        </div>
                    </div>
                </el-card>
                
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
</template>

<style scoped>
    /* 文章容器样式 */
    .article-container {
        width: 100%;
        margin: 0 auto;
    }
    
    /* 文章卡片样式 */
    .article-card {
        max-width: 100%;
        border-radius: 0;
        border: 1px solid #e8e8e8;
        box-shadow: none;
        margin-bottom: 20px;
    }
    /* 文章标题样式 */
    .article-title {
        font-size: 18px;
        font-weight: bold;
        color: #096dd9;
        margin-bottom: 12px;
        line-height: 1.5;
    }
    
    /* 文章内容样式 */
    .article-content {
        display: flex;
        align-items: flex-start;
        margin-bottom: 12px;
    }
    
    /* 文章logo样式 */
    .article-logo {
        width: 48px;
        height: 48px;
        margin-right: 12px;
        border-radius: 4px;
        object-fit: cover;
    }
    
    /* 文章正文样式 */
    .article-text {
        flex: 1;
        font-size: 14px;
        color: #333;
        line-height: 1.6;
        word-break: break-all;
        text-align: justify;
    }
    
    /* 文章底部信息样式 */
    .article-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        color: #999;
        padding-top: 8px;
        border-top: 1px solid #f5f5f5;
    }
    
    /* 作者信息样式 */
    .article-author {
        font-weight: 500;
        color: #666;
    }
    
    /* 时间样式 */
    .article-time {
        margin: 0 20px;
    }
    
    /* 统计信息样式 */
    .article-stats {
        display: flex;
        align-items: center;
        gap: 20px;
    }
    
    /* 统计项样式 */
    .stat-item {
        display: flex;
        align-items: center;
        gap: 5px;
    }
    
    /* 图标样式 */
    .icon-comment::before {
        content: "💬";
    }
    
    .icon-like::before {
        content: "👍";
    }
    
    .icon-view::before {
        content: "👁";
    }
</style>