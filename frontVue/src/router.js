import { createRouter, createWebHistory } from 'vue-router';
import LoginView from './interfaces/LoginView.vue';
import DashboardView from './interfaces/DashboardView.vue';
import AdminView from './interfaces/AdminView.vue';
import NoteDetailView from './interfaces/NoteDetailView.vue';

const routes = [
  {
    path: '/',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardView,
    meta: { requiresAuth: true } // 需要登录
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminView,
    meta: { requiresAuth: true }
  },
  {
    path: '/notes/:id',
    name: 'NoteDetail',
    component: NoteDetailView,
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) {
    next('/'); // 未登录跳转到登录页
  } else {
    next();
  }
});

export default router;
