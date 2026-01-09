import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/home/HomeView.vue'
import Register from '@/components/login/register.vue'
import Login from '@/components/login/index.vue'
import User from'@/components/user/index.vue'
import userlist from '@/components/user/userlist.vue'
import BlogRetails from '@/components/blog/blogretails.vue'
import BlogEditor from '@/components/blog/BlogEditor.vue'

// 分类相关模块
import FeaturedBlog from '@/views/Classification/HomeMiddle.vue' //精选
import Candidate from '@/views/Classification/Candidate.vue' //候选
import Subscription from '@/views/Classification/Subscription.vue' //订阅
import Follow from '@/views/Classification/Follow.vue' //关注
import MyComments from '@/views/Classification/MyComments.vue' //我评
import MyLikes from '@/views/Classification/MyLikes.vue' //我赞
import Footprint from '@/views/Classification/Footprint.vue' //足迹
import More from '@/views/Classification/More.vue' //更多
import Feedback from '@/views/Classification/Feedback.vue' //反馈
import Classification from '@/views/Classification/index.vue' //分类

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: false }, // 首页不需要登录
      children:[
        { path: '', redirect: 'featured' }, // 默认跳转到「精选」分类
        { path: 'featured', component: FeaturedBlog, name: 'FeaturedBlog' }, // 精选
        { path: 'candidate', component: Candidate, name: 'Candidate' }, // 候选
        { path: 'subscription', component: Subscription, name: 'Subscription' }, // 订阅
        { path: 'follow', component: Follow, name: 'Follow' }, // 关注
        { path: 'my-comments', component: MyComments, name: 'MyComments' }, // 我评
        { path: 'my-likes', component: MyLikes, name: 'MyLikes' }, // 我赞
        { path: 'footprint', component: Footprint, name: 'Footprint' }, // 足迹
        { path: 'more', component: More, name: 'More' }, // 更多
        { path: 'feedback', component: Feedback, name: 'Feedback' }, // 反馈
        { path: 'classification', component: Classification, name: 'Classification' }, // 分类
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { requiresAuth: false } // 不需要登录
    },
    {
      path: '/user',
      name: 'user',
      component: User,
      meta: { requiresAuth: true } // 需要登录 个人信息页面
    },
    {
      path:'/userdetails/:id',
      name: 'userdetails',
      component: userlist,
      meta:{requiresAuth: true}
    },
    {
      path:'/blogretails/:id',
      name:'blogretails',
      component: BlogRetails,
    },
    {
      path: '/register',
      name: 'register',
      component: Register,
      meta: { requiresAuth: false } // 不需要登录
    },
    {
      path: '/blog-editor',
      name: 'blog-editor',
      component: BlogEditor,
      meta: { requiresAuth: true } // 需要登录才能访问博客编辑页面
    }
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 获取本地存储的token
  const token = localStorage.getItem('access_token')
  const userInfo = localStorage.getItem('user_info')
  
  // 判断用户是否登录（确保返回布尔值）
  const isAuthenticated = !!(token && userInfo)
  
  console.log('路由守卫 - 从:', from.path, '到:', to.path, '已认证:', isAuthenticated)
  console.log('Token存在:', !!token, 'UserInfo存在:', !!userInfo)
  
  // 如果路由需要登录但用户未登录，跳转到登录页面
  if (to.meta.requiresAuth && !isAuthenticated) {
    console.log('需要登录，跳转到登录页')
    next('/login')
    return
  }
  
  // 如果用户已登录，访问登录或注册页面时跳转到首页
  if (isAuthenticated && (to.path === '/login' || to.path === '/register')) {
    console.log('已登录用户访问登录/注册页，重定向到首页')
    next('/')
    return
  }
  
  // 其他情况正常放行
  console.log('正常放行')
  next()
})

export default router
