<template>
  <section class="h-full min-h-0 flex flex-col bg-white">
    <div
      ref="chatContainer"
      class="chatScroll flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4"
    >
      <div
        v-if="loadingMessages"
        class="h-full flex items-center justify-center text-sm text-gray-400"
      >
        Cargando mensajes...
      </div>

      <div
        v-else-if="messages.length === 0"
        class="h-full flex flex-col items-center justify-center text-center py-12 select-none"
      >
        <svg
          class="w-36 h-36 mb-3 select-none mx-auto"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
          <path
            d="M55 70 C55 60.0589 63.0589 52 73 52 H127 C136.941 52 145 60.0589 145 70 V105 C145 114.941 136.941 123 127 123 H105 L85 140 V123 H73 C63.0589 123 55 114.941 55 105 V70 Z"
            fill="#9CA3AF"
          />
          <circle cx="85" cy="87" r="5.5" fill="#FFFFFF" />
          <circle cx="100" cy="87" r="5.5" fill="#FFFFFF" />
          <circle cx="115" cy="87" r="5.5" fill="#FFFFFF" />
          <circle cx="148" cy="58" r="4.5" fill="#6B7280" />
          <circle cx="52" cy="115" r="4" fill="#D1D5DB" />
          <circle cx="142" cy="125" r="3.5" fill="#E5E7EB" />
        </svg>

        <p class="text-gray-400 font-body text-sm italic">
          Aún no hay mensajes en este chat. ¡Sé el primero en escribir!
        </p>
      </div>

      <template v-else>
        <div
          v-for="(message, index) in messages"
          :key="message.id"
        >
          <div
            v-if="isDifferentDay(message, messages[index - 1])"
            class="flex justify-center my-5"
          >
            <span
              class="px-4 py-2 bg-[#F5F5F5] rounded-lg text-xs text-gray-500"
            >
              {{ formatMessageDate(message.created_at) }}
            </span>
          </div>

          <div
            class="flex"
            :class="isMyMessage(message)
              ? 'justify-end'
              : 'justify-start'"
          >
            <div
              class="max-w-[70%] px-4 py-3 rounded-2xl break-words shadow-sm transition-opacity"
              :class="[
                isMyMessage(message)
                  ? 'bg-[#140E0C] text-white rounded-br-md'
                  : 'bg-[#F5F5F5] text-[#332926] rounded-bl-md',
                message.pending ? 'opacity-75' : 'opacity-100'
              ]"
            >
              <p
                v-if="!isMyMessage(message)"
                class="text-xs font-bold mb-1 text-[#FF5A3C]"
              >
                {{ getSenderName(message) }}
              </p>

              <p class="text-sm leading-relaxed">
                {{ message.text }}
              </p>

              <p
                class="text-[11px] mt-1 text-right"
                :class="isMyMessage(message)
                  ? 'text-gray-300'
                  : 'text-gray-400'"
              >
                {{
                  new Date(message.created_at).toLocaleTimeString(
                    'es-AR',
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    }
                  )
                }}
              </p>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Aviso si ocurre algún error al enviar -->
    <div
      v-if="sendError"
      class="mx-6 mb-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs flex items-center justify-between gap-2"
    >
      <span>{{ sendError }}</span>
      <button type="button" @click="sendError = ''" class="font-bold">✕</button>
    </div>

    <form
      @submit.prevent="handleSubmit"
      class="shrink-0 flex gap-3 px-6 py-5 bg-white border-t border-gray-100"
    >
      <input
        v-model="newMessage"
        type="text"
        placeholder="Escribí un mensaje..."
        class="flex-1 min-w-0 px-5 py-3 bg-[#F7F7F7] rounded-full text-sm text-[#332926] outline-none focus:ring-2 focus:ring-[#E5E5E5]"
      />
      <button
        type="submit"
        :disabled="!newMessage.trim() || isSending"
        class="w-12 h-12 shrink-0 rounded-full bg-[#140E0C] text-white flex items-center justify-center hover:bg-[#332926] transition disabled:opacity-40"
      >
        <i class="fa-solid fa-paper-plane"></i>
      </button>
    </form>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import {
  fetchGroupMessages,
  fetchNewGroupMessages,
  fetchGroupMemberProfiles,
  sendMessage,
  subscribeToNewMessage,
  removeChatChannel
} from '../../services/chatService'
import { supabase } from '../../services/supabase.js'

const props = defineProps({
  groupId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['message-sent', 'message-received'])

const messages = ref([])
const newMessage = ref('')
const chatChannel = ref(null)
const currentUserId = ref(null)
const chatContainer = ref(null)
const loadingMessages = ref(true)
const isSending = ref(false)
const sendError = ref('')
const profilesById = ref({})
let pollInterval = null

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

const isMyMessage = (message) => {
  return message.user_id === currentUserId.value
}

const getSenderName = (message) => {
  if (profilesById.value[message.user_id]) {
    return profilesById.value[message.user_id]
  }
  if (message.sender_name && message.sender_name !== 'Usuario') {
    return message.sender_name
  }
  if (Array.isArray(message.profiles) && message.profiles[0]?.username) {
    return message.profiles[0].username
  }
  if (message.profiles && !Array.isArray(message.profiles) && message.profiles.username) {
    return message.profiles.username
  }
  return 'Usuario'
}

const isDifferentDay = (currentMessage, previousMessage) => {
  if (!previousMessage) return true
  const currentDate = new Date(currentMessage.created_at)
  const previousDate = new Date(previousMessage.created_at)

  return (
    currentDate.getFullYear() !== previousDate.getFullYear() ||
    currentDate.getMonth() !== previousDate.getMonth() ||
    currentDate.getDate() !== previousDate.getDate()
  )
}

const formatMessageDate = (date) => {
  const messageDate = new Date(date)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (
    messageDate.getDate() === today.getDate() &&
    messageDate.getMonth() === today.getMonth() &&
    messageDate.getFullYear() === today.getFullYear()
  ) {
    return 'Hoy'
  }

  if (
    messageDate.getDate() === yesterday.getDate() &&
    messageDate.getMonth() === yesterday.getMonth() &&
    messageDate.getFullYear() === yesterday.getFullYear()
  ) {
    return 'Ayer'
  }

  return messageDate.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

async function resolveUserProfile(userId) {
  if (!userId) return 'Usuario'
  if (profilesById.value[userId]) {
    return profilesById.value[userId]
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', userId)
    .maybeSingle()

  if (profile?.username) {
    profilesById.value = {
      ...profilesById.value,
      [userId]: profile.username
    }
    return profile.username
  }

  return 'Usuario'
}

async function handleIncomingMessage(incoming) {
  if (!incoming || (incoming.group_id && incoming.group_id !== props.groupId)) {
    return
  }

  if (messages.value.some(m => m.id === incoming.id)) {
    return
  }

  if (incoming.user_id === currentUserId.value) {
    const tempIdx = messages.value.findIndex(
      m => String(m.id).startsWith('temp-') && m.text === incoming.text
    )
    if (tempIdx !== -1) {
      messages.value[tempIdx] = {
        ...incoming,
        sender_name: profilesById.value[incoming.user_id] || 'Usuario'
      }
      return
    }
  }

  const username = await resolveUserProfile(incoming.user_id)
  const enriched = {
    ...incoming,
    sender_name: username,
    profiles: { username }
  }

  messages.value.push(enriched)
  emit('message-received', enriched)
  await scrollToBottom()
}

function startPollingFallback() {
  stopPollingFallback()
  pollInterval = setInterval(async () => {
    if (!props.groupId || loadingMessages.value) return

    const persistedMessages = messages.value.filter(
      m => !String(m.id).startsWith('temp-')
    )
    const lastTimestamp = persistedMessages.length
      ? persistedMessages[persistedMessages.length - 1].created_at
      : null

    try {
      const fresh = await fetchNewGroupMessages(props.groupId, lastTimestamp)
      for (const msg of fresh) {
        if (msg.sender_name && msg.sender_name !== 'Usuario') {
          profilesById.value[msg.user_id] = msg.sender_name
        }
        await handleIncomingMessage(msg)
      }
    } catch {
      // Silencioso en segundo plano
    }
  }, 2500)
}

function stopPollingFallback() {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
}

const loadChat = async () => {
  if (!props.groupId) return
  loadingMessages.value = true
  sendError.value = ''
  stopPollingFallback()

  try {
    if (chatChannel.value) {
      await removeChatChannel(chatChannel.value)
      chatChannel.value = null
    }

    messages.value = []

    const [memberProfiles, loadedMessages] = await Promise.all([
      fetchGroupMemberProfiles(props.groupId),
      fetchGroupMessages(props.groupId)
    ])

    const mergedProfiles = { ...memberProfiles }
    loadedMessages.forEach(m => {
      if (m.user_id && m.sender_name && m.sender_name !== 'Usuario') {
        mergedProfiles[m.user_id] = m.sender_name
      }
    })

    profilesById.value = mergedProfiles
    messages.value = loadedMessages
    loadingMessages.value = false
    await scrollToBottom()

    chatChannel.value = subscribeToNewMessage(
      props.groupId,
      handleIncomingMessage
    )
    startPollingFallback()
  } catch (error) {
    console.error('Error al cargar el chat:', error)
    loadingMessages.value = false
  }
}

const handleSubmit = async () => {
  const text = newMessage.value.trim()
  if (!text || isSending.value) return

  sendError.value = ''
  isSending.value = true

  if (!currentUserId.value) {
    const { data: { user } } = await supabase.auth.getUser()
    currentUserId.value = user?.id || null
  }

  newMessage.value = ''
  const tempId = `temp-${Date.now()}`
  const optimisticMessage = {
    id: tempId,
    group_id: props.groupId,
    user_id: currentUserId.value,
    text,
    created_at: new Date().toISOString(),
    sender_name: profilesById.value[currentUserId.value] || 'Usuario',
    pending: true
  }

  messages.value.push(optimisticMessage)
  await scrollToBottom()

  try {
    const saved = await sendMessage(props.groupId, text)

    if (saved.sender_name && saved.sender_name !== 'Usuario') {
      profilesById.value[saved.user_id] = saved.sender_name
    }

    const idx = messages.value.findIndex(m => m.id === tempId)
    if (idx !== -1) {
      if (messages.value.some(m => m.id === saved.id)) {
        messages.value.splice(idx, 1)
      } else {
        messages.value[idx] = saved
      }
    }

    emit('message-sent', saved)

    try {
      if (chatChannel.value) {
        await chatChannel.value.send({
          type: 'broadcast',
          event: 'new-message',
          payload: saved
        })
      }
    } catch (broadcastErr) {
      console.warn('No se pudo emitir por broadcast:', broadcastErr)
    }
  } catch (error) {
    console.error('Error al enviar:', error)
    messages.value = messages.value.filter(m => m.id !== tempId)
    newMessage.value = text
    sendError.value = error?.message || 'No se pudo enviar el mensaje.'
  } finally {
    isSending.value = false
  }
}

onMounted(async () => {
  try {
    const {
      data: { user },
      error
    } = await supabase.auth.getUser()

    if (error) throw error
    if (!user) {
      console.error('No hay usuario autenticado')
      return
    }

    currentUserId.value = user.id
    await loadChat()
  } catch (error) {
    console.error('Error al iniciar el chat:', error)
  }
})

watch(
  () => props.groupId,
  async (newGroupId, oldGroupId) => {
    if (newGroupId && newGroupId !== oldGroupId) {
      await loadChat()
    }
  }
)

onBeforeUnmount(async () => {
  stopPollingFallback()
  if (chatChannel.value) {
    await removeChatChannel(chatChannel.value)
    chatChannel.value = null
  }
})
</script>