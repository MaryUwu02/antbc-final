<template>
  <div class="flex h-screen overflow-hidden bg-[#FAFAFA]">
    <NavMobile />

    <main class="flex-1 min-w-0 min-h-0 overflow-hidden pt-16 pb-16 md:pt-0 md:pb-0">
      <div class="grid grid-cols-1 md:grid-cols-[35%_65%] h-full min-h-0">
        <section class="min-h-0 flex flex-col bg-white px-5 py-5 md:py-7 md:px-6">
          <div class="shrink-0 mb-5 md:mb-7">
            <h1 class="font-['Outfit'] font-bold text-2xl md:text-3xl text-[#332926]">
              Mis chats grupales
            </h1>
            <p class="mt-1 text-sm text-gray-500">
              Seleccioná un grupo para ver la conversación.
            </p>
          </div>
          <ListChats
            :chats="chats"
            :selected-chat="selectedChat"
            @select-chat="selectChat"
          />
        </section>

        <section class="hidden md:flex min-w-0 min-h-0 p-3">
          <div class="flex-1 min-w-0 min-h-0 bg-white rounded-2xl overflow-hidden flex flex-col">
            <div
              v-if="selectedChat"
              class="flex-1 min-h-0 flex flex-col"
            >
              <div class="shrink-0 px-6 py-5 flex items-center gap-3 border-b border-gray-100">
                <div
                  class="w-12 h-12 rounded-full bg-[#140E0C] text-white flex items-center justify-center font-semibold shrink-0"
                >
                  {{ selectedChat.name?.charAt(0).toUpperCase() }}
                </div>
                <div class="min-w-0">
                  <h2
                    class="font-['Outfit'] font-semibold text-xl text-[#332926] truncate"
                  >
                    {{ selectedChat.name }}
                  </h2>
                  <p class="text-sm text-gray-500">
                    Chat grupal
                  </p>
                </div>
              </div>
              <div class="flex-1 min-h-0 overflow-hidden">
                <Chats
                  :group-id="selectedChat.group_id || selectedChat.id"
                  @message-sent="updateChatPreview"
                  @message-received="updateChatPreview"
                />
              </div>
            </div>

            <div
              v-else
              class="flex-1 flex items-center justify-center"
            >
              <div class="text-center px-6 flex flex-col items-center justify-center select-none">
                <svg
                  class="w-44 h-44 mb-3 select-none mx-auto"
                  viewBox="0 0 200 200"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
                  <rect x="52" y="60" width="80" height="90" rx="12" fill="#9CA3AF" />
                  <circle cx="72" cy="80" r="8" fill="#FFFFFF" />
                  <rect x="86" y="76" width="34" height="8" rx="4" fill="#FFFFFF" />
                  <rect x="66" y="98" width="52" height="6" rx="3" fill="#E5E7EB" />
                  <rect x="66" y="110" width="38" height="6" rx="3" fill="#E5E7EB" />
                  <rect x="66" y="122" width="46" height="6" rx="3" fill="#E5E7EB" />
                  <path
                    d="M120 115 L145 140 L134 142 L142 160 L132 164 L124 146 L114 154 Z"
                    fill="#6B7280"
                    stroke="#FFFFFF"
                    stroke-width="2.5"
                    stroke-linejoin="round"
                  />
                  <circle cx="148" cy="65" r="4" fill="#D1D5DB" />
                  <circle cx="48" cy="120" r="3.5" fill="#D1D5DB" />
                </svg>

                <p class="text-gray-400 text-sm italic">
                  Seleccioná un grupo para ver la conversación.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div
        v-if="selectedChat"
        class="md:hidden fixed inset-0 z-50 bg-white flex flex-col"
      >
        <div class="shrink-0 px-5 py-4 flex items-center gap-3 border-b border-gray-100">
          <div class="relative group shrink-0">
            <button
              type="button"
              @click="selectedChat = null"
              aria-label="Volver a chats"
              class="w-11 h-11 rounded-xl border border-[#e5dfd4]
              bg-white text-[#8e867b] hover:text-[#4d4741]
              hover:bg-[#faf8f3] flex items-center justify-center
              transition-all duration-300"
            >
              <i class="fa-solid fa-arrow-left"></i>
            </button>

            <span
              class="absolute left-full top-1/2 -translate-y-1/2 ml-3
              px-3 py-1.5 rounded-lg bg-black
              text-white text-sm opacity-0 group-hover:opacity-100
              pointer-events-none transition-all duration-200
              whitespace-nowrap z-50 shadow-md"
            >
              Volver a chats
            </span>
          </div>

          <div
            class="w-10 h-10 rounded-full bg-[#140E0C] text-white flex items-center justify-center font-semibold"
          >
            {{ selectedChat.name?.charAt(0).toUpperCase() }}
          </div>
          <div class="min-w-0">
            <h2 class="font-semibold text-[#332926] truncate">
              {{ selectedChat.name }}
            </h2>
            <p class="text-sm text-gray-500">
              Chat grupal
            </p>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          <Chats
            :group-id="selectedChat.group_id || selectedChat.id"
            @message-sent="updateChatPreview"
            @message-received="updateChatPreview"
          />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import NavMobile from '../../components/mobile/NavMobile.vue'
import ListChats from '../../components/mobile/ListChats.vue'
import Chats from '../../pages/appweb/Chats.vue'
import { fetchGroups } from '../../services/groups'
import { supabase } from '../../services/supabase.js'
import { markChatsAsSeen } from '../../services/notification'

const chats = ref([])
const selectedChat = ref(null)
const loading = ref(true)
const listChannel = ref(null)
const currentUserId = ref(null)

function selectChat(chat) {
  selectedChat.value = chat
  if (currentUserId.value) {
    markChatsAsSeen(currentUserId.value, chat?.last_message_at || null)
  }
}

function updateChatPreview(message) {
  if (!message?.group_id) return
  if (currentUserId.value) {
    markChatsAsSeen(currentUserId.value, message.created_at)
  }

  const index = chats.value.findIndex(
    c => (c.group_id || c.id) === message.group_id
  )
  if (index === -1) return

  const updated = {
    ...chats.value[index],
    last_message: message.text,
    last_message_at: message.created_at
  }

  chats.value.splice(index, 1)
  chats.value.unshift(updated)
}

async function loadChats() {
  try {
    loading.value = true
    const [{ data: { user } }, loadedChats] = await Promise.all([
      supabase.auth.getUser(),
      fetchGroups()
    ])

    currentUserId.value = user?.id || null
    chats.value = loadedChats

    if (currentUserId.value) {
      const latestMsgAt = loadedChats
        .map(c => c.last_message_at)
        .filter(Boolean)
        .sort()
        .pop() || null
      markChatsAsSeen(currentUserId.value, latestMsgAt)
    }
  } catch (error) {
    console.error('Error al cargar los chats:', error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadChats()

  listChannel.value = supabase
    .channel('all-chats-list-updates')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      },
      payload => {
        if (payload?.new) {
          updateChatPreview(payload.new)
        }
      }
    )
    .subscribe()
})

onBeforeUnmount(async () => {
  if (listChannel.value) {
    await supabase.removeChannel(listChannel.value)
    listChannel.value = null
  }
})
</script>