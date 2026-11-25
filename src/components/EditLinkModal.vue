
<template>
    <BaseModal maxWidth="max-w-lg" @close="emit('close')">
        <div class="bg-white rounded-2xl p-6">

            <div class="flex justify-between items-center mb-6">
                <h2 class="font-['Outfit'] text-xl font-bold text-[#140E0C]">
                    Editar enlace
                </h2>
            </div>

            <form @submit.prevent="saveLink" class="flex flex-col gap-5">

                <div class="flex flex-col gap-2">
                    <label class="text-sm font-semibold">
                        Nombre del enlace
                    </label>

                    <input
                        v-model="form.name"
                        type="text"
                        placeholder="Ej. Documentación del proyecto"
                        required
                        class="w-full px-4 py-2.5 rounded-lg border border-gray-300
                        bg-white text-gray-700
                        focus:outline-none focus:ring-2 focus:ring-gray-300
                        focus:border-gray-400 focus:shadow-md
                        transition-all duration-300 ease-out"
                    />
                </div>

                <div class="flex flex-col gap-2">
                    <label class="text-sm font-semibold">
                        URL
                    </label>

                    <div class="relative">
                        <i class="fa-solid fa-link absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>

                        <input
                            v-model="form.url"
                            type="url"
                            placeholder="https://ejemplo.com"
                            required
                            class="w-full px-4 py-2.5 pl-11 rounded-lg border border-gray-300
                            bg-white text-gray-700
                            focus:outline-none focus:ring-2 focus:ring-gray-300
                            focus:border-gray-400 focus:shadow-md
                            transition-all duration-300 ease-out"
                        />
                    </div>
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
                        class="btn-primary text-white rounded-xl px-5 py-2.5 text-sm"
                    >
                        Guardar cambios
                    </button>
                </div>

            </form>
        </div>
    </BaseModal>
</template>

<script setup>
import { reactive, watch } from 'vue'
import BaseModal from './BaseModal.vue'

const props = defineProps({
    link: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(['close', 'save'])

const form = reactive({
    name: '',
    url: ''
})

watch(
    () => props.link,
    (link) => {
        if (!link) return

        form.name = link.name || ''
        form.url = link.url || ''
    },
    { immediate: true }
)

const saveLink = () => {
    try {
        const url = new URL(form.url)

        if (!['http:', 'https:'].includes(url.protocol)) return

        emit('save', {
            id: props.link.id,
            type: 'link',
            name: form.name.trim(),
            url: url.href
        })

    } catch {
        return
    }
}
</script>