import { createRouter, createWebHistory } from 'vue-router'
import TodayPage from '../views/TodayPage.vue'
import MilestonePage from '../views/MilestonePage.vue'
import SettingsPage from '../views/SettingsPage.vue'

const routes = [
  {
    path: '/',
    name: 'Today',
    component: TodayPage
  },
  {
    path: '/milestone',
    name: 'Milestone',
    component: MilestonePage
  },
  {
    path: '/settings',
    name: 'Settings',
    component: SettingsPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
