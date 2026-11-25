<template>
    <BaseModal maxWidth="max-w-lg" @close="emit('close')">
        <div class="bg-white rounded-2xl p-6">

            <div class="flex justify-between items-center mb-6">
                <h2 class="font-['Outfit'] text-xl font-bold text-[#140E0C]">
                    Crear tarea
                </h2>
            </div>

            <form @submit.prevent="saveTask" class="flex flex-col gap-5">

                <div class="flex flex-col gap-2">
                    <label class="text-sm font-semibold">Nombre de la tarea</label>

                    <input
                        v-model="form.name"
                        type="text"
                        placeholder="Ej. Investigar fuentes"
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
                        Descripción
                        <span class="text-gray-400 font-normal">(Opcional)</span>
                    </label>

                    <textarea
                        v-model="form.description"
                        rows="3"
                        placeholder="Agregá detalles sobre esta tarea..."
                        class="w-full px-4 py-2.5 rounded-lg border border-gray-300
                        bg-white text-gray-700
                        focus:outline-none focus:ring-2 focus:ring-gray-300
                        focus:border-gray-400 focus:shadow-md
                        transition-all duration-300 ease-out"
                    ></textarea>
                </div>

                <div class="flex flex-col gap-2">
                    <label class="text-sm font-semibold">Responsable</label>

                    <select
                        v-model="form.assignee"
                        required
                        class="w-full px-4 py-2.5 rounded-lg border border-gray-300
                        bg-white text-gray-700
                        focus:outline-none focus:ring-2 focus:ring-gray-300
                        focus:border-gray-400 focus:shadow-md
                        transition-all duration-300 ease-out"
                        >
                        <option value="" disabled>Seleccionar integrante</option>

                        <option
                            v-for="member in members"
                            :key="member.id"
                            :value="member.id"
                        >
                            {{ member.username || member.name }}
                        </option>
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-semibold">Estado</label>

                        <select
                        v-model="form.status"
                        class="w-full px-4 py-2.5 rounded-lg border border-gray-300
                        bg-white text-gray-700
                        focus:outline-none focus:ring-2 focus:ring-gray-300
                        focus:border-gray-400 focus:shadow-md
                        transition-all duration-300 ease-out"
                        >
                        <option value="pending">Pendiente</option>
                        <option value="in_progress">En progreso</option>
                        <option value="completed">Completada</option>
                        </select>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-semibold">Fecha de entrega</label>

                        <input
                        v-model="form.due_date"
                        type="date"
                        :min="today"
                        required
                        class="w-full px-4 py-2.5 rounded-lg border border-gray-300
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
                        Crear tarea
                    </button>
                </div>
            </form>
        </div>
    </BaseModal>
</template>

<script setup>
import { reactive } from 'vue'
import BaseModal from './BaseModal.vue'

defineProps({
    members: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits(['close', 'save'])

const today = new Date().toISOString().slice(0, 10)

const form = reactive({
    name: '',
    description: '',
    assignee: '',
    status: 'pending',
    due_date: ''
})

const saveTask = () => {
    emit('save', {
        id: crypto.randomUUID(),
        type: 'task',
        name: form.name.trim(),
        description: form.description.trim(),
        assignee: form.assignee,
        status: form.status,
        due_date: form.due_date,
        created_at: new Date().toISOString()
    })
}
</script>