<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <Search v-model="search" />

    <div
      v-if="filteredChats.length === 0"
      class="flex-1 flex flex-col items-center justify-center py-10 text-center select-none"
    >
      <svg
        class="w-36 h-36 mb-3 select-none mx-auto"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="100" cy="100" r="75" fill="#F3F4F6" />

        <path
          d="M85 55 C85 46.7157 91.7157 40 100 40 H140 C148.284 40 155 46.7157 155 55 V85 C155 93.2843 148.284 100 140 100 H120 L105 112 V100 H100 C91.7157 100 85 93.2843 85 85 V55 Z"
          fill="#D1D5DB"
        />
        <rect x="100" y="58" width="36" height="5" rx="2.5" fill="#F3F4F6" />
        <rect x="100" y="70" width="24" height="5" rx="2.5" fill="#F3F4F6" />

        <path
          d="M50 80 C50 71.7157 56.7157 65 65 65 H110 C118.284 65 125 71.7157 125 80 V110 C125 118.284 118.284 125 110 125 H85 L70 138 V125 H65 C56.7157 125 50 118.284 50 110 V80 Z"
          fill="#9CA3AF"
        />
        <rect x="65" y="83" width="42" height="5" rx="2.5" fill="#FFFFFF" />
        <rect x="65" y="96" width="26" height="5" rx="2.5" fill="#FFFFFF" />

        <circle cx="45" cy="65" r="4" fill="#6B7280" />
        <circle cx="150" cy="120" r="5" fill="#D1D5DB" />
        <circle cx="140" cy="32" r="3.5" fill="#E5E7EB" />
      </svg>

      <p class="text-gray-400 text-sm italic">
        No hay chats disponibles.
      </p>
    </div>

    <ul
      v-else
      class="flex-1 min-h-0 mt-5 overflow-y-auto space-y-2 pr-1"
    >
      <li
        v-for="chat in filteredChats"
        :key="chat.id"
      >
        <button
          type="button"
          @click="$emit('select-chat', chat)"
          class="w-full flex items-center gap-3 p-3 rounded-xl text-left transition"
          :class="selectedChat?.id === chat.id
            ? 'bg-[#F7F7F7]'
            : 'hover:bg-[#F7F7F7]'"
        >
          <div
            class="w-11 h-11 rounded-full bg-[#140E0C] text-white flex items-center justify-center font-semibold shrink-0"
          >
            {{ chat.name?.charAt(0).toUpperCase() }}
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <span
                class="font-semibold text-[#332926] truncate"
              >
                {{ chat.name }}
              </span>

              <span
                v-if="chat.last_message_at"
                class="text-xs text-gray-400 shrink-0"
              >
                {{
                  new Date(chat.last_message_at).toLocaleTimeString(
                    'es-AR',
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    }
                  )
                }}
              </span>
            </div>
            <span
              class="block text-sm text-gray-500 truncate mt-0.5"
            >
              {{ chat.last_message || 'Todavía no hay mensajes' }}
            </span>
          </div>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Search from '../../components/mobile/Search.vue'

const props = defineProps({
  chats: {
    type: Array,
    default: () => []
  },
  selectedChat: {
    type: Object,
    default: null
  }
})

defineEmits(['select-chat'])
const search = ref('')

const filteredChats = computed(() => {
  if (!search.value.trim()) {
    return props.chats
  }

  return props.chats.filter(chat =>
    chat.name
      ?.toLowerCase()
      .includes(search.value.toLowerCase())
  )
})
</script>