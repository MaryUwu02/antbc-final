<template>
  <div
    v-if="file"
    :to="`/mydocs/${file.id}`"
    class="bg-white rounded-2xl shadow border border-gray-100 overflow-visible flex flex-col justify-between"
  >
    <div>
      <img
        v-if="imageUrl"
        :src="imageUrl"
        class="w-full h-36 object-cover rounded-t-2xl"
      />

      <div class="p-5 flex flex-col gap-3">
        <div class="flex justify-between items-start gap-2">
          <RouterLink
            v-if="file"
            :to="`/mydocs/${file.id}`"
            class="hover:text-blue-800">
              <h4 class="font-['Outfit'] underline font-medium text-lg text-[#140E0C] hover:text-blue-800 break-words">
                {{ file.name }}
              </h4>
          </RouterLink>

          <div class="flex items-center gap-1 shrink-0">
            <button
              type="button"
              @click.stop="toggleFavorite"
              :title="file.is_favorite ? 'Quitar de favoritos' : 'Marcar como favorito'"
              class="p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <i
                :class="file.is_favorite
                  ? 'fa-solid fa-star text-yellow-400'
                  : 'fa-regular fa-star text-gray-400 hover:text-yellow-500'"
              ></i>
            </button>

            <div ref="menuRef" class="relative">
              <button
                type="button"
                @click.stop="toggleMenu"
                class="p-2 rounded-lg text-gray-400 hover:bg-gray-100 transition"
              >
                <i class="fa-solid fa-ellipsis-vertical"></i>
              </button>

              <transition name="fade-scale">
                <div
                  v-if="open"
                  class="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden"
                >
                  <ul class="py-1 text-sm text-gray-700">
                    <li>
                      <button
                        type="button"
                        class="block w-full text-left px-4 py-2 hover:bg-gray-100"
                        @click="editFile"
                      >
                        Editar documento
                      </button>
                    </li>

                    <li>
                      <button
                        type="button"
                        class="block w-full text-left px-4 py-2 hover:bg-gray-100"
                        @click="ArchiveFile"
                      >
                        Archivar documento
                      </button>
                    </li>

                    <li>
                      <button
                        type="button"
                        class="block w-full text-left px-4 py-2 hover:bg-gray-100"
                        @click="duplicateFile"
                      >
                        Duplicar documento
                      </button>
                    </li>

                    <li>
                      <button
                        type="button"
                        class="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                        @click="deleteFile"
                      >
                        Eliminar documento
                      </button>
                    </li>
                  </ul>
                </div>
              </transition>
            </div>
          </div>
        </div>

        <p class="text-xs text-gray-400">
          Última edición: {{ formattedDate }}
        </p>

        <div v-if="file.tags?.length" class="flex flex-wrap gap-2">
          <span
            v-for="(tag, index) in file.tags"
            :key="index"
            class="px-2.5 py-1 text-xs rounded-full bg-gray-100 text-gray-700"
          >
            {{ tag }}
          </span>
        </div>
      </div>
    </div>
  </div>

  <button
    v-else
    type="button"
    @click="createFile"
    class="bg-white rounded-2xl shadow border border-gray-100
    min-h-[250px] flex flex-col items-center justify-center
    gap-3 text-gray-400
    hover:text-gray-700 hover:shadow-md hover:-translate-y-0.5
    transition-all duration-300"
  >
    <div
      class="w-12 h-12 rounded-full bg-gray-100
      flex items-center justify-center"
    >
      <i class="fa-solid fa-plus text-xl"></i>
    </div>

    <span class="font-['Outfit'] font-medium text-sm">
      Crear documento
    </span>
  </button>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue"

const props = defineProps({
  file: {
    type: Object,
    default: null
  }
})

const emit = defineEmits([
  "create",
  "edit",
  "archive",
  "duplicate",
  "delete",
  "favorite"
])

const open = ref(false)
const menuRef = ref(null)

const imageUrl = computed(() => {
  const src = props.file?.image_url || props.file?.image
  if (!src) return null
  if (typeof src === "string") return src
  return URL.createObjectURL(src)
})

const formattedDate = computed(() => {
  const raw = props.file?.updated_at || props.file?.updatedAt || props.file?.created_at
  if (!raw) return "hace poco"
  try {
    return new Date(raw).toLocaleDateString()
  } catch {
    return String(raw)
  }
})

function handleClickOutside(event) {
  if (menuRef.value && !menuRef.value.contains(event.target)) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside)
})

function createFile() {
  emit("create")
}

function toggleMenu() {
  open.value = !open.value
}

function toggleFavorite() {
  emit("favorite", props.file)
}

function editFile() {
  open.value = false
  emit("edit", props.file)
}

function ArchiveFile() {
  open.value = false
  emit("archive", props.file)
}

function duplicateFile() {
  open.value = false
  emit("duplicate", props.file)
}

function deleteFile() {
  open.value = false
  emit("delete", props.file)
}
</script>

<style scoped>
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.15s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>