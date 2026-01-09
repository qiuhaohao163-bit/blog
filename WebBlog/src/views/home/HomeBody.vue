<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { BlogList, Cation } from '@/api/index.api'
import { useRouter } from 'vue-router';
const router = useRouter()
// 分类列表数据
const catList = ref([
    {id:1, name : '分类', icon: 'icon-fenlei'},
    {id:2, name : '精选', icon : 'icon-jingxuan'},
    {id:3, name : '候选', icon : 'icon-triangle-right'},
    {id:4, name : '订阅', icon : 'icon-dingyue'},
    {id:5, name : '关注', icon : 'icon-yiguanzhu'},
    {id:6, name : '我评', icon : 'icon-pingjia'},
    {id:7, name : '我赞', icon : 'icon-dianzan_kuai'},
    {id:8, name : '足迹', icon : 'icon-zuji'},
    {id:9, name : '更多', icon : 'icon-iconmore'},
    {id:10, name : '反馈', icon : 'icon-fankui'},
])

// 1. 新增：当前选中的分类ID
const activeCatId = ref(2) // 默认选中第一个分类

// 分类详情列表
const categorylist = ref([])
// 控制分类盒子显示/隐藏
const showCategoryBox = ref(false)

// 文章数据相关（从HomeMiddle.vue复用）
const articleList = ref([])
const originalArticleList = ref([])
const currentPage = ref(1)
const total = ref(0)

const handleCatClick = async (catItem) => {
    console.log('点击了分类：', catItem)
    // 更新选中分类
    activeCatId.value = catItem.id

    // 重置页码为1（切换分类后从第一页开始显示）
    currentPage.value = 1
// 持久化选中样式
    switch(catItem.id) {
        case 1: // 分类
            console.log('执行分类逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到分类路由
            router.push('/classification')
            break
        case 2: // 精选
            console.log('执行精选逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到精选路由
            router.push('/featured')
            break
        case 3: // 候选
            console.log('执行候选逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到候选路由
            router.push('/candidate')
            break
        case 4: // 订阅
            console.log('执行订阅逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到订阅路由
            router.push('/subscription')
            break
        case 5: // 关注
            console.log('执行关注逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到关注路由
            router.push('/follow')
            break
        case 6: // 我评
            console.log('执行我评逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到我评路由
            router.push('/my-comments')
            break
        case 7: // 我赞
            console.log('执行我赞逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到我赞路由
            router.push('/my-likes')
            break
        case 8: // 足迹
            console.log('执行足迹逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到足迹路由
            router.push('/footprint')
            break
        case 9: // 更多
            console.log('执行更多逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到更多路由
            router.push('/more')
            break
        case 10: // 反馈
            console.log('执行反馈逻辑')
            // 隐藏分类盒子
            showCategoryBox.value = false
            // 跳转到反馈路由
            router.push('/feedback')
            break
        default:
            // 默认隐藏分类盒子
            showCategoryBox.value = false
            break
    }
    console.log(categorylist);
}

// 路由路径到分类ID的映射
const routeToCatIdMap = {
    '/classification': 1,
    '/featured': 2,
    '/candidate': 3,
    '/subscription': 4,
    '/follow': 5,
    '/my-comments': 6,
    '/my-likes': 7,
    '/footprint': 8,
    '/more': 9,
    '/feedback': 10
}

// 根据路由设置当前激活的分类ID
const setActiveCatByRoute = () => {
    const currentRoute = router.currentRoute.value.path
    activeCatId.value = routeToCatIdMap[currentRoute] || 2
}

onMounted(async()=>{
    console.log('dome组件已挂载')
    // 根据当前路由设置激活的分类ID
    setActiveCatByRoute()
    
    try {
        const res = await BlogList()
        if (res.data.code===200){
            // console.log('API返回的数据:', res.data.data);
            originalArticleList.value = res.data.data // 存储原始数据
            console.log('输出数据',articleList);

            articleList.value = [...originalArticleList.value] // 初始化显示全部
            total.value = articleList.value.length
        }
    } catch (error) {
        console.error('API请求失败:', error);
    }
})

// 监听路由变化，更新激活的分类ID
watch(() => router.currentRoute.value.path, () => {
    setActiveCatByRoute()
})
</script>

<template>
    <div class="body">
        <div class="l">
            <!-- 给分类项添加点击事件和选中样式 -->
           <div
               v-for="(item,index) in catList"
               :key="item.id"
               @click="handleCatClick(item)"
               :class="['catList', { active: activeCatId === item.id }]"
           >
                <i :class="[ 'iconfont' , item.icon]"></i> {{ item.name }}
           </div>
        </div>
        <div class="a">
            <router-view />
        </div>
        <div class="r">
            <div class="topic">热门推荐：
                <div>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
            </div>
            </div>

            <div class="topic">编辑推荐：
                <div>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
                <span>赋能智慧隧道施工：工程车辆多模态数据采集系统</span>
            </div>
            </div>
        </div>
    </div>
    <!-- 分类弹出遮罩层 --> 

</template>

<style scoped>
    /* 网格布局样式 */
    .body {
        display: grid;
        grid-template-columns: 1fr 4fr 2fr;
        gap: 20px;
        padding: 20px;
        width: 100%;
        height: calc(100vh - 120px);
    }

    /* 分类列表样式 */
    .catList {
        width: 85%;
        height: 50px;
        text-align: center;
        line-height: 50px;
        margin-right: 10px;
        cursor: pointer;
        user-select: none;
        transition: all 0.2s;
        border-radius: 4px;
        margin-bottom: 8px; /* 新增：分类项间距 */
    }

    /* 新增：分类选中样式 */
    .catList.active {
        background-color: #42b983;
        color: white;
        box-shadow: 0 4px 8px rgba(66, 185, 131, 0.2);
    }

    .catList:hover:not(.active) {
        color: #42b983;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        background-color: #f0f9ff;
    }


    /* 推荐 */
    .topic{
        font-size: 14px;
        margin-bottom: 20px;
    }
    .topic div{
        margin-top: 20px;
        padding-left: 10px;
    }
    /* 分类弹窗遮罩层 */
    .classification-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }

    /* 分类弹窗样式 */
    .classification {
        position: relative;
        height: 65vh;
        width: 57vw;
        max-width: 1200px;
        background-color: #fff;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    /* 分类弹窗头部 */
    .classification-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #e8e8e8;
        background-color: #fafafa;
    }

    .classification-header h3 {
        margin: 0;
        font-size: 18px;
        font-weight: bold;
        color: #333;
    }

    .classification-header .icon-close {
        font-size: 20px;
        cursor: pointer;
        color: #999;
        transition: color 0.2s;
    }

    .classification-header .icon-close:hover {
        color: #333;
    }

    /* 分类弹窗内容区域 */
    .classification-content {
        flex: 1;
        columns: 5;
        column-gap: 20px;
        padding: 20px;
        overflow-y: auto;
    }

    .classification-content div {
        break-inside: avoid-column;
        margin-bottom: 20px;
    }

    .classification-content h4 {
        margin: 0 0 10px 0;
        color: #333;
        font-size: 14px;
        font-weight: bold;
        padding-bottom: 5px;
        border-bottom: 2px solid #42b983;
    }

    .classification-content p {
        margin: 5px 0;
        padding: 5px 8px;
        color: #666;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.2s;
        border-radius: 4px;
    }

    .classification-content p:hover {
        background-color: #f0f9ff;
        color: #42b983;
    }
</style>