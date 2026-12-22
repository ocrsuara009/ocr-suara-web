import { createRouter, createWebHistory } from 'vue-router'
import { listTitle, username } from './session.js'
import ChangePasswordView from './views/ChangePasswordView.vue'
import DetailView from './views/DetailView.vue'
import HomeView from './views/HomeView.vue'
import LoginView from './views/LoginView.vue'
import SettingView from './views/SettingView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { title: 'Sign in' } },
    { path: '/', name: 'home', component: HomeView },
    { path: '/suara/:id', name: 'detail', component: DetailView, props: true, meta: { title: 'Suara detail' } },
    { path: '/setting', name: 'setting', component: SettingView, meta: { title: 'Setting' } },
    { path: '/change-password', name: 'change-password', component: ChangePasswordView, meta: { title: 'Change password' } },
    { path: '/:unknown(.*)', redirect: '/' },
  ],
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : { top: 0 }),
})

router.beforeEach((to) => {
  if (!username.value && to.name !== 'login') return { name: 'login' }
  if (username.value && to.name === 'login') return { name: 'home' }
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? listTitle.value} - Suara`
})

export default router
