import { createRouter, createWebHistory } from 'vue-router'
import DeltaForcePage from '../views/DeltaForcePage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'deltaforce',
      component: DeltaForcePage
    },
    {
      path: '/deltaforce',
      name: 'deltaforce-page',
      component: DeltaForcePage
    }
  ]
})

export default router
