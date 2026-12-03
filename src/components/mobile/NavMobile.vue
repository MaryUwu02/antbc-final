<template>
  <div>
    <nav
      :class="[
        'hidden md:flex md:flex-col md:h-screen md:sticky md:top-0 py-4 transition-all duration-300 border-r border-black/10 dark:border-gray-800 bg-white dark:bg-gray-900 z-40',
        collapsed ? 'md:w-20 px-2' : 'md:w-64 px-4'
      ]"
      aria-label="Sidebar navigation"
    >
      <div class="flex items-center transition-all duration-300" :class="collapsed ? 'flex-col justify-center gap-4' : 'justify-between px-2'">
        <img
          :src="collapsed ? logoIcon : logoFull"
          alt="AntBC logo"
          class="object-contain transition-all duration-300 dark:brightness-0 dark:invert"
          :class="collapsed ? 'w-10 h-10' : 'h-14 w-auto max-w-[180px]'"
        />
        <button @click="collapsed = !collapsed" class="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-800 transition-colors">
          <i class="fa-solid fa-bars text-xl text-black/70 dark:text-gray-300"></i>
        </button>
      </div>

      <ul class="flex-1 mt-8 space-y-2">
        <li
          v-for="link in topLinks"
          :key="link.name"
          class="relative group"
        >
          <router-link
            v-if="link.path"
            :to="link.path"
            class="nav-item flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200"
            :class="[getLinkTextClasses(link), collapsed ? 'justify-center px-0' : '']"
          >
            <span class="nav-bg"></span>
            
            <div class="relative z-10 flex items-center justify-center">
              <i :class="[getIcon(link), 'w-5 h-5 text-center']"></i>

              <span
                v-if="link.path === '/notifications' && unreadNotiCount > 0"
                class="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900"
              >
                {{ formatBadge(unreadNotiCount) }}
              </span>

              <!-- Aviso numérico exclusivo de Mensajes (chats grupales) -->
              <span
                v-if="link.path === '/allchats' && unreadChatCount > 0"
                class="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900"
              >
                {{ formatBadge(unreadChatCount) }}
              </span>
            </div>

            <span
              v-if="!collapsed"
              class="font-medium whitespace-nowrap relative z-10"
            >
              {{ link.name }}
            </span>
          </router-link>

          <div
            v-if="collapsed"
            class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-lg bg-black dark:bg-gray-800 text-white text-sm opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-md"
          >
            {{ link.name }}
          </div>
        </li>
      </ul>

      <ul class="pt-4 border-t border-black/10 dark:border-gray-800 space-y-2">
        <li
          v-for="link in bottomLinks"
          :key="link.name"
          class="relative group"
        >
          <router-link
            v-if="link.path"
            :to="link.path"
            class="nav-item flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200"
            :class="[getLinkTextClasses(link), collapsed ? 'justify-center px-0' : '']"
          >
            <span class="nav-bg"></span>
            <i :class="[getIcon(link), 'w-5 h-5 text-center relative z-10']"></i>
            <span
              v-if="!collapsed"
              class="font-medium whitespace-nowrap relative z-10"
            >
              {{ link.name }}
            </span>
          </router-link>

          <button
            v-else-if="link.action"
            @click="link.action"
            class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200"
            :class="[getLinkTextClasses(link), collapsed ? 'justify-center px-0' : '']"
          >
            <span class="nav-bg"></span>
            <i :class="[getIcon(link), 'w-5 h-5 text-center relative z-10']"></i>
            <span
              v-if="!collapsed"
              class="font-medium whitespace-nowrap relative z-10"
            >
              {{ link.name }}
            </span>
          </button>
          
          <div
            v-if="collapsed"
            class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-lg bg-black dark:bg-gray-800 text-white text-sm opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-md"
          >
            {{ link.name }}
          </div>
        </li>
      </ul>
    </nav>

    <nav class="md:hidden fixed top-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-b border-black/10 dark:border-gray-800 flex items-center justify-between px-4 py-3 h-16 transition-colors">
      <div class="flex items-center gap-3">
        <router-link to="/home" class="flex items-center">
          <img 
            :src="logoIcon" 
            alt="AntBC" 
            class="h-8 w-auto object-contain dark:brightness-0 dark:invert" 
          />
        </router-link>
      </div>

      <div class="relative">
        <button 
          @click="userMenuOpen = !userMenuOpen" 
          class="p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-black/5 dark:border-gray-700 relative"
        >
          <i class="fa-solid fa-user text-lg text-black/70 dark:text-gray-200 w-7 h-7 flex items-center justify-center"></i>
          
          <span
            v-if="unreadNotiCount > 0"
            class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900"
          >
            {{ formatBadge(unreadNotiCount) }}
          </span>
        </button>

        <transition name="dropdown">
          <div
            v-if="userMenuOpen"
            class="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-black/10 dark:border-gray-800 overflow-hidden z-50 origin-top-right transition-colors"
          >
            <router-link 
              to="/notifications" 
              @click="userMenuOpen = false" 
              class="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-black/70 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-sky-950/30 dark:hover:text-sky-400 transition-colors border-b border-black/5 dark:border-gray-800"
            >
              <span class="flex items-center gap-2">
                <i class="fa-regular fa-bell w-5"></i> Notificaciones
              </span>
              <span
                v-if="unreadNotiCount > 0"
                class="min-w-[20px] h-5 px-1.5 text-[11px] font-bold text-white bg-red-500 rounded-full flex items-center justify-center"
              >
                {{ formatBadge(unreadNotiCount) }}
              </span>
            </router-link>
            <router-link 
              to="/settings" 
              @click="userMenuOpen = false" 
              class="block w-full text-left px-4 py-3 text-sm font-medium text-black/70 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-sky-950/30 dark:hover:text-sky-400 transition-colors"
            >
              <i class="fa-solid fa-gear w-5"></i> Configuración
            </router-link>
            <button 
              @click="openLogoutModal" 
              class="block w-full text-left px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors border-t border-black/5 dark:border-gray-800"
            >
              <i class="fa-solid fa-arrow-right-from-bracket w-5"></i> Cerrar sesión
            </button>
          </div>
        </transition>
      </div>
    </nav>

    <nav class="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-black/10 dark:border-gray-800 bg-white dark:bg-gray-900 pb-safe transition-colors">
      <ul class="flex items-center justify-around py-1">
        <li v-for="link in mobileLinks" :key="link.name" class="flex-1">
          <router-link
            :to="link.path"
            class="nav-item flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 mx-0.5"
            :class="getLinkTextClasses(link)"
          >
            <span class="nav-bg"></span>
            <div class="relative z-10 flex items-center justify-center mb-1">
              <i :class="[getIcon(link), 'text-lg']"></i>
              <span
                v-if="link.path === '/allchats' && unreadChatCount > 0"
                class="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 text-[9px] font-bold leading-none text-white bg-red-500 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900"
              >
                {{ formatBadge(unreadChatCount) }}
              </span>
            </div>
            <span class="text-[9px] font-medium relative z-10 leading-tight text-center">{{ link.name }}</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <BaseModal v-if="showLogoutModal" @close="showLogoutModal = false">
      <div class="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 w-full max-w-md z-10 transition-colors">
        <h2 class="font-['Outfit'] font-medium text-xl text-gray-900 dark:text-white mb-4">
          ¿Estás seguro de que quieres cerrar sesión?
        </h2>
        <p class="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Puedes volver cuando quieras iniciando sesión con tu cuenta sin ningún problema.
        </p>

        <div class="flex justify-end gap-3 mt-6">
          <button 
            @click="showLogoutModal = false" 
            class="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button 
            @click="confirmLogout" 
            class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import BaseModal from '../BaseModal.vue'
import logoIcon from '../../assets/imgs/logo-1-negro.png'
import logoFull from '../../assets/imgs/logo-2-negro.png'
import { supabase } from '../../services/supabase'
import {
  fetchUnreadNotificationsSummary,
  fetchUnreadChatsSummary,
  markNotificationsAsSeen,
  markChatsAsSeen,
  fetchUserGroupIds
} from '../../services/notification'

const router = useRouter()
const route = useRoute()

const collapsed = ref(false)
const userMenuOpen = ref(false)
const showLogoutModal = ref(false)

const unreadNotiCount = ref(0)
const unreadChatCount = ref(0)

const currentUserId = ref(null)
const userGroupIds = ref(new Set())
const unreadNotiIds = new Set()
const unreadChatIds = new Set()
let activityChannel = null

function formatBadge(count) {
  return count > 99 ? '99+' : String(count)
}

async function ensureUserId() {
  if (currentUserId.value) return currentUserId.value
  const { data: { user } } = await supabase.auth.getUser()
  currentUserId.value = user?.id || null
  return currentUserId.value
}

function clearNotiBadgeLocally() {
  unreadNotiIds.clear()
  unreadNotiCount.value = 0
}

function clearChatBadgeLocally() {
  unreadChatIds.clear()
  unreadChatCount.value = 0
}

async function syncCounters() {
  try {
    const uid = await ensureUserId()
    if (!uid) return

    // 1. Sincronizar Notificaciones (solo cambios en grupos)
    if (route.path === '/notifications') {
      markNotificationsAsSeen(uid)
      clearNotiBadgeLocally()
    } else {
      const notiSummary = await fetchUnreadNotificationsSummary()
      unreadNotiIds.clear()
      notiSummary.ids.forEach(id => unreadNotiIds.add(id))
      unreadNotiCount.value = unreadNotiIds.size
    }

    // 2. Sincronizar Mensajes (solo mensajes nuevos en chats)
    if (route.path === '/allchats') {
      markChatsAsSeen(uid)
      clearChatBadgeLocally()
    } else {
      const chatSummary = await fetchUnreadChatsSummary()
      userGroupIds.value = new Set(chatSummary.groupIds)
      unreadChatIds.clear()
      chatSummary.ids.forEach(id => unreadChatIds.add(id))
      unreadChatCount.value = unreadChatIds.size
    }
  } catch (err) {
    console.error('Error sincronizando contadores:', err)
  }
}

async function setupRealtime() {
  const uid = await ensureUserId()
  if (!uid) return

  const ids = await fetchUserGroupIds(uid)
  userGroupIds.value = new Set(ids)

  if (activityChannel) {
    await supabase.removeChannel(activityChannel)
    activityChannel = null
  }

  activityChannel = supabase
    .channel(`nav-badges-${uid}`)
    // Notificaciones nuevas de interacción en grupos -> botón Notificaciones
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${uid}`
      },
      payload => {
        const noti = payload?.new
        if (!noti?.notification_id) return

        if (route.path === '/notifications') {
          markNotificationsAsSeen(uid, noti.created_at)
          clearNotiBadgeLocally()
          return
        }

        const key = String(noti.notification_id)
        if (!unreadNotiIds.has(key)) {
          unreadNotiIds.add(key)
          unreadNotiCount.value = unreadNotiIds.size
        }
      }
    )
    // Mensajes nuevos en chats grupales -> botón Mensajes
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      },
      payload => {
        const msg = payload?.new
        if (!msg?.id) return
        if (msg.user_id === uid) return
        if (!userGroupIds.value.has(msg.group_id)) return

        if (route.path === '/allchats') {
          markChatsAsSeen(uid, msg.created_at)
          clearChatBadgeLocally()
          return
        }

        const key = String(msg.id)
        if (!unreadChatIds.has(key)) {
          unreadChatIds.add(key)
          unreadChatCount.value = unreadChatIds.size
        }
      }
    )
    // Actualizar lista de grupos del usuario al unirse o salir
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'group_members',
        filter: `user_id=eq.${uid}`
      },
      async () => {
        const updatedIds = await fetchUserGroupIds(uid)
        userGroupIds.value = new Set(updatedIds)
      }
    )
    .subscribe()
}

async function handleGroupMembershipChange() {
  const uid = await ensureUserId()
  if (!uid) return
  const updatedIds = await fetchUserGroupIds(uid)
  userGroupIds.value = new Set(updatedIds)
}

watch(
  () => route.path,
  async () => {
    await syncCounters()
  },
  { immediate: true }
)

const closeDropdown = (e) => {
  if (userMenuOpen.value && !e.target.closest('.relative')) {
    userMenuOpen.value = false
  }
}

const handleVisibilitySync = () => {
  if (document.visibilityState === 'visible') {
    syncCounters()
  }
}

onMounted(async () => {
  document.addEventListener('click', closeDropdown)
  document.addEventListener('visibilitychange', handleVisibilitySync)
  window.addEventListener('notifications-seen', clearNotiBadgeLocally)
  window.addEventListener('notifications-updated', syncCounters)
  window.addEventListener('chats-seen', clearChatBadgeLocally)
  window.addEventListener('group-joined', handleGroupMembershipChange)
  window.addEventListener('group-left', handleGroupMembershipChange)
  await setupRealtime()
})

onUnmounted(async () => {
  document.removeEventListener('click', closeDropdown)
  document.removeEventListener('visibilitychange', handleVisibilitySync)
  window.removeEventListener('notifications-seen', clearNotiBadgeLocally)
  window.removeEventListener('notifications-updated', syncCounters)
  window.removeEventListener('chats-seen', clearChatBadgeLocally)
  window.removeEventListener('group-joined', handleGroupMembershipChange)
  window.removeEventListener('group-left', handleGroupMembershipChange)

  if (activityChannel) {
    await supabase.removeChannel(activityChannel)
    activityChannel = null
  }
})

function openLogoutModal() {
  userMenuOpen.value = false
  showLogoutModal.value = true
}

async function confirmLogout() {
  showLogoutModal.value = false
  router.push('/login')
}

const navLinks = [
  { section: 'main', name: 'Inicio', path: '/home', icon: 'fa-solid fa-house', activeIcon: 'fa-solid fa-house-chimney' },
  { section: 'main', name: 'Notificaciones', path: '/notifications', icon: 'fa-regular fa-bell', activeIcon: 'fa-solid fa-bell' },
  { section: 'main', name: 'Mensajes', path: '/allchats', icon: 'fa-regular fa-comments', activeIcon: 'fa-solid fa-comments' },
  { section: 'main', name: 'Archivados', path: '/archived', icon: 'fa-regular fa-folder', activeIcon: 'fa-solid fa-folder-open' },
  { section: 'main', name: 'Papelera', path: '/trash', icon: 'fa-regular fa-trash-can', activeIcon: 'fa-solid fa-trash-can' },
  { section: 'bottom', name: 'Configuración', path: '/settings', icon: 'fa-solid fa-gear', activeIcon: 'fa-solid fa-gear' },
  { section: 'bottom', name: 'Cerrar sesión', icon: 'fa-solid fa-arrow-right-from-bracket', activeIcon: 'fa-solid fa-arrow-right-from-bracket', action: openLogoutModal, danger: true }
]

const topLinks = computed(() => navLinks.filter(link => link.section === 'main'))
const bottomLinks = computed(() => navLinks.filter(link => link.section === 'bottom'))

const mobileLinks = computed(() =>
  navLinks.filter(
    link => link.section === 'main' && ['Inicio', 'Mensajes', 'Archivados', 'Papelera'].includes(link.name)
  )
)

function isActive(path) {
  if (!path) return false
  return route.path.startsWith(path)
}

function getLinkTextClasses(link) {
  if (link.danger) {
    return 'text-red-500 hover:text-red-600'
  }
  return isActive(link.path)
    ? 'text-orange-600 dark:text-sky-400 font-semibold' 
    : 'text-black/60 dark:text-gray-400 hover:text-black dark:hover:text-sky-300'
}

function getIcon(link) {
  return isActive(link.path) && link.activeIcon ? link.activeIcon : link.icon
}
</script>

<style>
.nav-item {
  position: relative;
  overflow: hidden;
}

.nav-item .nav-bg {
  position: absolute;
  inset: 0;
  background-color: #ffecd6;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: inherit;
  z-index: 0;
}

.dark .nav-item .nav-bg {
  background-color: rgba(14, 165, 233, 0.2);
}

.nav-item:not(.text-red-500):hover .nav-bg {
  transform: scaleX(1);
  opacity: 0.5;
}

.router-link-active .nav-bg,
.router-link-exact-active .nav-bg {
  transform: scaleX(1);
  opacity: 1;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}

@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .pb-safe {
    padding-bottom: env(safe-area-inset-bottom);
  }
}
</style>