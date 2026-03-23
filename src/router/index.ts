import { createRouter, createWebHistory } from 'vue-router'
import Welcome from '@/views/Welcome.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import UserProfile from '@/views/UserProfile.vue'
import ArticleList from '@/views/ArticleList.vue'
import { useAuthStore } from '@/store/auth'
import ArticleDetaill from '@/views/ArticleDetail.vue' 
import ArticlePublish from '@/views/ArticlePublish.vue'
import ProblemDetail from '@/views/ProblemDetail.vue'
import ProblemPublish from '@/views/ProblemPublish.vue'
import ProblemList from '@/views/ProblemList.vue'
import ProblemSubmit from '@/views/ProblemSubmit.vue'
import SubmissionDetail from '@/views/SubmissionDetail.vue'
import Manage from '@/views/Manage.vue'
import UItry from '@/views/UItry.vue'
import Graph from '@/views/Graph.vue'
import Node from '@/views/Node.vue' 

const routes = [
  {
    path: '/',
    name: 'Welcome',
    component: Welcome
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path:'/profile',
    name:'UserProfile',
    component: UserProfile,
    meta: { requiresAuth: true } // 只有登录用户才能访问个人中心
  },
  {
    path:'/articles',
    name:'ArticleList',
    component:ArticleList
  },
  {
    path: '/articles/:id',
    name: 'ArticleDetail',
    component: ArticleDetaill, 
    props: true
  },
  {
    path: '/article/edit/:id', 
    name: 'ArticleEdit',
    component: ArticlePublish, 
    props: true 
  },
  {
    path: '/publish',
    name: 'ArticlePublish',
    component: ArticlePublish,
    meta: { requiresAuth: true } 
  },{
    path: '/problems',
    name: 'ProblemList',
    component: ProblemList
  },{
    path: '/t',
    name: 'p3rUi',
    component: UItry
  },
    {
    path: '/problems/:id', 
    name: 'ProblemDetail',
    component: ProblemDetail,
    meta: { title: '题目详情' },
  },{
    path: '/problem/publish', 
    name: 'ProblemPublish',
    component: ProblemPublish,
    meta: { requiresAuth: true, requiresAdmin: true } 
  },
  {
      path: '/problem/publish/:problemId', 
      name: 'ProblemEdit', 
      component: () => import('../views/ProblemPublish.vue'),
      props: true,
      meta: { requiresAuth: true, isAdmin: true }
    },{
    path: '/problems/:id/submit', 
    name: 'ProblemSubmit',
    component: ProblemSubmit,
    props: true, 
  }, {
    path: '/submission/:id',
    name: 'SubmissionDetail', 
    component: SubmissionDetail,
    props: true, 
  },{
    path:'/manage',
    name:'Manage',
    component: Manage
  },{
    path:'/graph',
    name:'Graph',
    component: Graph
  }, {
    path: '/node/:node_id', 
    name: 'NodeDetail',
    component: Node, // 使用 Node.vue 组件
    props: true, // 允许将路由参数 node_id 作为 prop 传递给组件
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局路由守卫，用于鉴权
router.beforeEach((to) => {
  const auth = useAuthStore()

  // 未登录用户尝试访问需要鉴权的页面，则重定向到登录页
  if (to.meta.requiresAuth && !auth.user) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // 检查管理员权限
  if (to.meta.requiresAdmin && (!auth.user || auth.user.isManager !== 1)) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // 已登录用户尝试访问登录页，则重定向到个人中心
  // 但是如果是权限不足导致的重定向，则允许访问登录页
  if (to.path === '/login' && auth.user && !to.query.redirect) {
    return '/profile'
  }
})

export default router