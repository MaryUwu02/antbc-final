<template>
  <BaseModal maxWidth="max-w-lg" @close="emit('close')">
    <div class="bg-white rounded-2xl p-6">

      <div class="flex justify-between items-center mb-6">
        <h2 class="font-['Outfit'] text-xl font-bold text-[#140E0C]">
          Editar archivo
        </h2>
      </div>

      <form @submit.prevent="saveChanges" class="flex flex-col gap-5">

        <div class="flex flex-col gap-2">
          <label class="text-sm font-semibold">Archivo actual</label>

          <div class="flex items-center gap-3 p-4 rounded-xl bg-[#F5F1E9]">
            <i :class="getFileIcon(currentFileName)"
            class="text-2xl text-[#8E8172]"></i>

            <div class="min-w-0">
              <p class="text-sm font-semibold text-[#2D2926] truncate">
                {{ currentFileName }}
              </p>
              <p class="text-xs text-gray-400">
                {{ newFile ? 'Se reemplazará al guardar' : 'Archivo adjunto' }}
              </p>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-sm font-semibold">Nombre del archivo</label>

          <input
            v-model="name"
            type="text"
            placeholder="Nombre del archivo"
            required
            class="w-full px-4 py-2.5 rounded-lg border border-gray-300
            bg-white text-gray-700 focus:outline-none focus:ring-2
            focus:ring-gray-300 transition"
          />
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-sm font-semibold">
            Reemplazar archivo (opcional)
          </label>

          <label class="border-2 border-dashed border-gray-200 rounded-xl
            p-6 flex flex-col items-center gap-3 cursor-pointer
            hover:border-[#0A88C4] transition">

            <i class="fa-solid fa-cloud-arrow-up text-2xl text-gray-400"></i>

            <span class="text-sm text-gray-500">
              Seleccioná un nuevo archivo
            </span>

            <input
              type="file"
              class="hidden"
              @change="handleFile"
            />
          </label>

          <p v-if="newFile" class="text-sm text-gray-500">
            <i class="fa-regular fa-file mr-2"></i>
            {{ newFile.name }}
          </p>
        </div>

        <div class="flex justify-end gap-3">
          <button
            type="button"
            @click="emit('close')"
            class="text-sm text-gray-500 px-4"
          >
            Cancelar
          </button>

          <button
            type="submit"
            :disabled="!name.trim()"
            class="btn-primary text-white rounded-xl px-5 py-2.5
            text-sm disabled:opacity-40"
          >
            Guardar cambios
          </button>
        </div>

      </form>
    </div>
  </BaseModal>
</template>

<script setup>
import { ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'

const props = defineProps({
  file: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'save'])

const name = ref('')
const newFile = ref(null)

const currentFileName = ref('')

watch(
  () => props.file,
  (file) => {
    if (!file) return

    name.value = file.name || ''
    currentFileName.value = file.name || 'Archivo sin nombre'
    newFile.value = null
  },
  { immediate: true }
)

const handleFile = (event) => {
  const selectedFile = event.target.files[0] || null

  if (!selectedFile) return

  newFile.value = selectedFile

  name.value = selectedFile.name
  event.target.value = ''
}

const getFileIcon = (fileName = '') => {
  const extension = fileName.split('.').pop()?.toLowerCase()

  const icons = {
    pdf: 'fa-solid fa-file-pdf',
    doc: 'fa-solid fa-file-word',
    docx: 'fa-solid fa-file-word',
    xls: 'fa-solid fa-file-excel',
    xlsx: 'fa-solid fa-file-excel',
    ppt: 'fa-solid fa-file-powerpoint',
    pptx: 'fa-solid fa-file-powerpoint',
    jpg: 'fa-solid fa-file-image',
    jpeg: 'fa-solid fa-file-image',
    png: 'fa-solid fa-file-image',
    mp4: 'fa-solid fa-file-video',
    mp3: 'fa-solid fa-file-audio',
    zip: 'fa-solid fa-file-zipper'
  }

  return icons[extension] || 'fa-solid fa-file'
}

const saveChanges = () => {
  if (!name.value.trim()) return

  emit('save', {
    ...props.file,
    name: name.value.trim(),
    newFile: newFile.value
  })
}
</script>