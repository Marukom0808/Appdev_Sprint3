// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Favorites from '../pages/Favorites.vue'
import Feedback from '../pages/Feedback.vue'
import AdminDashboard from '../pages/AdminDashboard.vue'
import Profile from '../pages/Profile.vue'
import Login from '../pages/Login.vue'
import Signup from '../pages/Signup.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/favorites', component: Favorites, meta: { requiresAuth: true } },
  { path: '/feedback', component: Feedback },
  { path: '/admin', component: AdminDashboard, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/login', component: Login },
  { path: '/signup', component: Signup }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const session = JSON.parse(localStorage.getItem('session') || 'null')
  const isLoggedIn = !!session
  const isAdmin = session?.role === 'Admin'

  if ((to.path === '/login' || to.path === '/signup') && isLoggedIn) {
    return next('/')
  }

  if (to.meta.requiresAuth && !isLoggedIn) {
    return next('/login')
  }

  if (to.meta.requiresAdmin && !isAdmin) {
    return next('/')
  }

  next()
})

export default router
