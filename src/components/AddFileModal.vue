
<template>
    <BaseModal maxWidth="max-w-lg" @close="emit('close')">
        <div class="bg-white rounded-2xl p-6">

        <div class="flex justify-between items-center mb-6">
            <h2 class="font-['Outfit'] text-xl font-bold text-[#140E0C]">
            Subir archivo
            </h2>
        </div>

        <form @submit.prevent="saveFile" class="flex flex-col gap-5">

            <div class="flex flex-col gap-2">
            <label class="text-sm font-semibold">Archivo</label>
            
            <label class="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-[#0A88C4] transition">
                <i class="fa-solid fa-cloud-arrow-up text-3xl text-gray-400"></i>
                <span class="text-sm text-gray-500">
                    Seleccioná un archivo
                </span>
                <span class="text-xs text-gray-400">
                    Cualquier formato
                </span>

                <input
                type="file"
                class="hidden"
                @change="handleFile"
                />
            </label>

            <p v-if="selectedFile" class="text-sm text-gray-500">
                <i class="fa-regular fa-file mr-2"></i>
                {{ selectedFile.name }}
            </p>
            </div>

            <div class="flex flex-col gap-2">
            <label class="text-sm font-semibold">Nombre del archivo</label>

            <input
                v-model="name"
                type="text"
                placeholder="Ej. Investigación inicial"
                required
                class="w-full px-4 py-2.5 rounded-lg border border-gray-300
                bg-white text-gray-700
                focus:outline-none focus:ring-2 focus:ring-gray-300
                focus:border-gray-400 focus:shadow-md
                transition-all duration-300 ease-out"
            />
            </div>

            <div class="flex justify-end gap-3">
            <button type="button" @click="emit('close')" class="text-sm text-gray-500 px-4">
                Cancelar
            </button>

            <button
                type="submit"
                :disabled="!selectedFile"
                class="btn-primary text-white rounded-xl px-5 py-2.5 text-sm"
            >
                Subir archivo
            </button>
            </div>

        </form>
        </div>
    </BaseModal>
</template>

<script setup>
import { ref } from 'vue'
import BaseModal from './BaseModal.vue'

const emit = defineEmits(['close', 'save'])

const selectedFile = ref(null)
const name = ref('')

const handleFile = (event) => {
    selectedFile.value = event.target.files[0] || null

    if (selectedFile.value && !name.value) {
        name.value = selectedFile.value.name
    }
}

const saveFile = () => {
    if (!selectedFile.value || !name.value.trim()) return

    emit('save', {
        type: 'file',
        name: name.value.trim(),
        file: selectedFile.value
    })
}
</script>