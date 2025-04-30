import { createRouter, createWebHistory } from 'vue-router'

import AccueilView from '../views/AccueilView.vue'
import SessionsView from '../views/SessionsView.vue'
import AProposView from '../views/AproposView.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AccueilView,
    },
    {
      path: '/sessions',
      component: SessionsView,

    },
    {
      path: '/apropos',
      component: AProposView,

    }
  ],
})

export default router
