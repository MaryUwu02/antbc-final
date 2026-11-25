import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../pages/LandingPage.vue'
import Register from '../pages/Register.vue'
import Login from '../pages/Login.vue'
import NotFound from '../pages/NotFound.vue';

const routes = [
  { path: '/', name: 'Landing', component: LandingPage },
  { path: '/register', name: 'Register', component: Register },
  { path: '/login', name: 'Login', component: Login },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },

  { path: '/home', component: () => import('../pages/appweb/Home.vue') },
  { path: '/settings', component: () => import('../pages/appweb/Settings.vue') },
  { path: '/allreminders', component: () => import('../pages/appweb/AllReminders.vue') },
  { path: '/notifications', component: () => import('../pages/appweb/Notifications.vue') },
  { path: '/allchats', component: () => import('../pages/appweb/AllChats.vue') },
  { path: '/trash', component: () => import('../pages/appweb/Trash.vue') },
  { path: '/archived', component: () => import('../pages/appweb/Archived.vue') },
  { path: '/group/:id', component: () => import('../pages/appweb/MyGroup.vue'), props: true },
  { path: '/pomodorocomponent/:id', component: () => import('../components/PomodoroComponent.vue'), props: true},
  { path: '/flashcard/:id', component: () => import('../pages/appweb/MyFlashcards.vue'), props: true },
  { path: '/mydocs/:id/item/:itemId', name: 'docs-page-editor', component: () => import('../pages/appweb/DocsPageEditor.vue'), props: true },
  { path: '/mydocs/:id', name: 'mydocs', component: () => import('../pages/appweb/MyDocs.vue'), props: true }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router