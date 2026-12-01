<template>
  <div>
    <h3 class="font-['Outfit'] font-medium text-xl text-gray-900 mb-4">Recordatorios</h3>

    <div
      v-if="reminders.length === 0"
      class="flex flex-col items-center justify-center py-8 text-center"
    >
      <svg
        class="w-36 h-36 mb-3 select-none"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
        
        <rect x="55" y="55" width="90" height="95" rx="12" fill="#E5E7EB" />
        
        <path d="M55 67 C55 60.3726 60.3726 55 67 55 H133 C139.627 55 145 60.3726 145 67 V78 H55 V67 Z" fill="#9CA3AF" />
        
        <rect x="72" y="47" width="6" height="14" rx="3" fill="#6B7280" />
        <rect x="122" y="47" width="6" height="14" rx="3" fill="#6B7280" />
        
        <rect x="70" y="90" width="38" height="6" rx="3" fill="#9CA3AF" />
        <circle cx="120" cy="93" r="4" fill="#D1D5DB" />
        
        <rect x="70" y="108" width="48" height="6" rx="3" fill="#9CA3AF" />
        <circle cx="126" cy="111" r="4" fill="#D1D5DB" />
        
        <rect x="70" y="126" width="30" height="6" rx="3" fill="#D1D5DB" />
        <circle cx="112" cy="129" r="4" fill="#E5E7EB" />

        <circle cx="135" cy="135" r="18" fill="#9CA3AF" />
        <circle cx="135" cy="135" r="14" fill="#FFFFFF" />
        <path d="M135 127 V135 H141" stroke="#6B7280" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>

      <p class="text-gray-400 font-body text-sm italic">
        Todavía no creaste ningún recordatorio.
      </p>
    </div>

    <div v-else class="flex flex-col gap-4">

      <div
        v-for="item in visibleReminders"
        :key="item.id"
        class="flex items-start bg-gray-50 rounded-xl shadow-sm border-l-4 p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ease-out"
        :style="{
          borderLeftColor: item.color || '#34A469'
        }"
      >
        <div class="flex-1 flex flex-col gap-2">
          <div class="flex items-start justify-between">

            <h4 class="font-['Outfit'] font-medium text-gray-800">
              {{ item.title }}
            </h4>

            <div class="flex items-center gap-3 text-gray-500">
              <i
                class="fa-solid fa-pen-to-square cursor-pointer hover:text-gray-800 transition text-lg"
                @click="openEdit(item)"
              ></i>

              <i
                class="fa-solid fa-xmark cursor-pointer hover:text-gray-800 transition text-lg"
                @click="openDeleteReminder(item)"
              ></i>
            </div>
          </div>

          <p class="text-sm text-gray-600">
            {{ item.description }}
          </p>

          <span class="text-xs text-gray-500">
            {{ formatDate(item.date) }}
          </span>
        </div>
      </div>

    </div>

    <EditReminderModal
      v-if="showEditModal"
      :reminder="selectedReminder"
      @close="showEditModal = false"
      @updated="handleUpdatedReminder"
    />

    <DeleteModal
      v-if="showDeleteReminderModal"
      title="Eliminar recordatorio"
      @close="showDeleteReminderModal = false"
      @confirm="confirmDeleteReminder"
    >
      <span>
        ¿Estás seguro de que querés eliminar este recordatorio?
      </span>
    </DeleteModal>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"
import { deleteReminder } from "../../services/reminder.js"
import EditReminderModal from "../EditReminderModal.vue"
import DeleteModal from "../DeleteModal.vue"

const props = defineProps({
  reminders: {
    type: Array,
    default: () => []
  },
  limit: {
    type: Number,
    default: 4
  }
})

const emit = defineEmits([
  "updated",
  "deleted"
])

const showEditModal = ref(false)
const selectedReminder = ref(null)

const showDeleteReminderModal = ref(false)
const reminderToDelete = ref(null)

const visibleReminders = computed(() => {
  const sorted = [...props.reminders].sort((a, b) => {
    return String(b.date).localeCompare(String(a.date))
  })

  return sorted.slice(0, props.limit)
})

function formatDate(dateStr) {
  if (!dateStr) return ""

  const [year, month, day] = String(dateStr).slice(0, 10).split("-")

  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  )

  return date.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric"
  })
}

function openEdit(reminder) {
  selectedReminder.value = reminder
  showEditModal.value = true
}

function handleUpdatedReminder(updatedReminder) {
  emit("updated", updatedReminder)

  showEditModal.value = false
}

function openDeleteReminder(reminder) {
  reminderToDelete.value = reminder
  showDeleteReminderModal.value = true
}

async function confirmDeleteReminder() {
  try {
    await deleteReminder(reminderToDelete.value.id)

    emit("deleted", reminderToDelete.value.id)

    showDeleteReminderModal.value = false
    reminderToDelete.value = null

  } catch (error) {
    console.error("Error eliminando recordatorio:", error)
  }
}
</script>