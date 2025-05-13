// router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../supabase'
import AccueilView from '../views/AccueilView.vue'
import SessionsView from '../views/SessionsView.vue'
import SessionMonthView from '../views/SessionMonthView.vue'
import AProposView from '../views/AProposView.vue'
import UeEpreuvesView from '../views/UeEpreuvesView.vue'
import EventRoomsView from '../views/EventRoomsView.vue'
import LocalSupervisorView from '../views/LocalSupervisorView.vue'


const routes = [
  {
    path: '/',
    component: AccueilView,
    meta: {
      breadcrumb: 'Accueil'
    }
  },
  {
    path: '/sessions',
    component: SessionsView,
    meta: {
      requiresAuth: true,
      breadcrumb: 'sessions'
    }
  },
  {
    path: '/sessions/:id',
    component: SessionMonthView,
    meta: {
      requiresAuth: true,
      breadcrumb: route => {
        // Ici on pourrait récupérer le label dynamiquement, mais gardons simple
        return 'détail session'
      }
    }
  },
  {
    path: '/apropos',
    component: AProposView,
    meta: {
      breadcrumb: 'À propos'
    }
  }, {
  path: '/sessions/:sessionId/ue/:ueId',
  component: UeEpreuvesView,
  meta: {
    requiresAuth: true,
    breadcrumb: 'ue'
  }
},
{
  path: '/sessions/:sessionId/ue/:ueId/event/:eventId',
  component: EventRoomsView,
  meta: {
    requiresAuth: true,
    breadcrumb: 'épreuve'
  }
},
{
  path: '/sessions/:sessionId/ue/:ueId/event/:eventId/room/:roomId',
  component: LocalSupervisorView,
  meta: {
    requiresAuth: true,
    breadcrumb: 'local'
  }
}
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard pour protéger les routes
router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth) {
    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      next({ path: '/' })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
