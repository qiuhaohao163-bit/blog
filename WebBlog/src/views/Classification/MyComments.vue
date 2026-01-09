<script setup>
    import { ref, onMounted } from 'vue';
    import {postComment, getUserInfo} from '@/api/index.api'
    import router from '@/router';
    const showArticleList =ref([])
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
    onMounted(async()=>{
        const res = await getUserInfo()
        const user_id = {
            user_id : res.data.data.user_id 
        }
        
        const response = await postComment(user_id)
        showArticleList.value = response.data.data
        console.log(response.data);
        
    })
// 我评模块
console.log('我评模块已加载');
</script>

<template>
    <div class="my-comments-module">
        我评论过
        <div class="box" v-for="item in showArticleList" :key="item.comment_id" style="margin-bottom: 10px;">
            <!-- <div></div> -->
            <router-link class="article-title" :to="'/blogretails/' + item.article_id">{{ item.article_title }}</router-link>
            <!-- <div class="article-title" @click="goToBlog(item.article_id)">{{ item.article_title }}</div> -->
            <div class="article-content">
                <img :src="item.author_info.profile || 'https://picsum.photos/id/1/100/100'" alt="keymind" class="article-logo">
                <div class="article-text">{{ extractFirstParagraph(item.article_content) }}</div>
            </div>
            <div class="article-footer">
                    <router-link class="article-author" :to="'/userdetails/'+ item.author_info.author_id" >{{ item.author_info.author_name }}</router-link>
                    <div class="article-author">{{ item.author.author_name }}</div>
                    <div class="article-time">{{ item.article_release_time }}</div>
                    <div class="article-stats">
                        <span class="stat-item">
                            <i class="icon-comment"></i> {{ item.article_comments }}
                        </span>
                        <span class="stat-item">
                                <i class="icon-like"></i> {{ item.article_likes }}
                        </span>
                        <span class="stat-item">
                            <i class="icon-view"></i> {{ item.article_browse }}
                        </span>
                    </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.my-comments-module {
    padding: 20px;
    /* margin-bottom: 30px; */
    /* text-align: center; */
}
.box{
    width: 100%;
    padding: 10px;
    /* box-shadow: 10px 10px 5px #888888; */
    border: 1px solid #7b7878;
}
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