import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 10000
})

// 添加请求拦截器，在请求头中携带JWT token
api.interceptors.request.use(
  config => {
    // 获取本地存储的token
    const token = localStorage.getItem('access_token')
    if (token) {
      // 添加Authorization请求头
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    // 处理请求错误
    return Promise.reject(error)
  }
)

// 添加响应拦截器，处理token过期等问题
api.interceptors.response.use(
  response => {
    // 直接返回响应数据
    return response
  },
  error => {
    console.log('API请求错误:', error.response?.status, error.config?.url)
    
    // 处理响应错误
    if (error.response && error.response.status === 401) {
      console.log('401错误，清除token')
      // token过期或无效，清除本地存储
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_info')
      
      // 只有当前不在登录页时才跳转
      const currentPath = window.location.pathname
      console.log('当前路径:', currentPath)
      
      if (currentPath !== '/login' && currentPath !== '/register') {
        console.log('跳转到登录页')
        // 使用setTimeout避免与路由守卫冲突
        setTimeout(() => {
          window.location.href = '/login'
        }, 100)
      }
    }
    return Promise.reject(error)
  }
)

// 注册请求
export const register = (data) => {
  return api.post('/user/registration/', data)
}

// 登录请求
export const login = (data) => {
  return api.post('/user/login/', data)
}

// 获取用户信息请求
export const getUserInfo = () => {
  return api.get('/user/user_info/')
}
// 通过id获取相应信息
export const postUserInfo = (data) => {
  return api.post('/user/user_info/',data)
}

// 初始页面请求
export const Initialization = () => {
  return api.get('/user/user_info/')
}

// 博客文章列表
export const BlogList = () => {
  return api.get('/blog/bloglist/')
}
// 通过id获取文章列表
export const postBlogList = (data) => {
  return api.post('/blog/bloglist/',data)
}
// 通过id获取文章详情页
export const postBlogDetails = (data) =>{
  return api.post('/blog/blogdetails/',data)
}
// 分类列表
export const Cation =() =>{
  return api.get('/cation/category/')
}
// 更新用户信息
export const Uploaduser = (data) => {
  return api.post('/user/uploaduser/', data)
}
// 文章点赞

export const LikeBolg =(data) => {
  return api.post('/blog/like/',data)
}

// 获取博客评论列表
export const getCommentsList = (data) => {
  return api.post('/blog/comments/', data)
}

// 提交评论
export const submitComment = (data) => {
  return api.post('/blog/submit_comment/', data)
}

// 发布博客
export const publishBlog = (data) => {
  return api.post('/blog/publish_blog/', data)
}

// 获取博客详情
export const getBlogDetail = (blogId) => {
  return api.get(`/blog/blogdetail/${blogId}/`)
}

// 我评论
export const postComment = (userId) => {
  return api.post('/blog/byidcomment/',userId)
}

// 关注用户
export const followUser = (data) => {
  return api.post('/user/concern/', data)
}

// 取消关注用户
export const unfollowUser = (followeeId) => {
  return api.delete(`/user/concern/${followeeId}/`)
}

// 获取关注状态
export const getFollowStatus = (followeeId) => {
  return api.get(`/user/concern/status/${followeeId}/`)
}

// 获取用户动态
export const getUserActivity = () => {
  return api.get('/user/activity/')
}

export default api
