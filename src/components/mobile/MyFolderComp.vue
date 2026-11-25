<!-- Organizamos los documentos, archivos, tareas y enlaces de la carpeta -->

<template>
    <div class="w-full min-w-0 flex flex-col gap-3">

        <div class="flex items-center justify-between">
            <p class="text-sm text-gray-500">
                Elementos de la carpeta
            </p>

            <p class="text-sm font-semibold text-[#8E8172]">
                {{ totalItems }}/10
            </p>
        </div>

        <div
            v-if="(activeFilter === 'all' && documents.length > 0) || activeFilter === 'document'"
            class="flex flex-col gap-3"
        >
            <p
                v-if="documents.length === 0"
                class="bg-white rounded-2xl border border-gray-100 py-10 text-center text-sm text-gray-500"
            >
                Todavía no hay documentos en esta carpeta.
            </p>

            <div
                v-for="document in documents"
                :key="document.id"
                class="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
                <div class="flex items-center gap-3 min-w-0 flex-1">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-file-lines text-[#8E8172]"></i>
                    </div>

                    <div class="min-w-0 flex-1">
                        <RouterLink
                            :to="`/mydocs/${document.folder_id}/item/${document.id}`"
                            class="text-sm font-semibold text-[#2D2926] hover:text-[#E3562B] transition block truncate"
                        >
                            {{ document.name }}
                        </RouterLink>

                        <p class="text-xs text-gray-400">
                            Documento de texto
                        </p>
                    </div>
                </div>

                <div class="flex items-center justify-between sm:justify-end gap-3 sm:gap-5 w-full sm:w-auto pl-13 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                    <p class="text-xs sm:text-sm text-gray-400 truncate">
                        {{ getCreatorName(document) }} · {{ formatDate(document.created_at || document.uploaded_at) }}
                    </p>

                    <div class="flex items-center gap-1 shrink-0">
                        <RouterLink
                            :to="`/mydocs/${document.folder_id}/item/${document.id}`"
                            title="Editar"
                            class="p-2 text-gray-400 hover:text-[#34A46A] transition"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </RouterLink>

                        <button
                            @click="emit('delete', document)"
                            title="Eliminar"
                            class="p-2 text-gray-400 hover:text-red-500 transition"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div
            v-if="(activeFilter === 'all' && files.length > 0) || activeFilter === 'file'"
            class="flex flex-col gap-3"
        >
            <p
                v-if="files.length === 0"
                class="bg-white rounded-2xl border border-gray-100 py-10 text-center text-sm text-gray-500"
            >
                Todavía no hay archivos en esta carpeta.
            </p>

            <div
                v-for="file in files"
                :key="file.id"
                class="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
                <button
                    @click="emit('open', file)"
                    class="flex items-center gap-3 min-w-0 flex-1 text-left group"
                >
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <i
                            :class="getFileIcon(file.name)"
                            class="text-[#8E8172] text-lg"
                        ></i>
                    </div>

                    <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold text-[#2D2926] group-hover:text-[#E3562B] transition truncate">
                            {{ file.name }}
                        </p>

                        <p class="text-xs text-gray-400 mt-1">
                            {{ getFileExtension(file) }}
                        </p>
                    </div>
                </button>

                <div class="flex items-center justify-between sm:justify-end gap-3 sm:gap-5 w-full sm:w-auto pl-13 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                    <p class="text-xs sm:text-sm text-gray-400 truncate">
                        {{ getCreatorName(file) }} · {{ formatDate(file.created_at || file.uploaded_at) }}
                    </p>

                    <div class="flex items-center gap-1 shrink-0">
                        <button
                            @click="emit('edit-file', file)"
                            title="Editar archivo"
                            class="p-2 rounded-lg text-gray-400 hover:text-[#34A46A] transition"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button
                            @click="emit('delete', file)"
                            title="Eliminar archivo"
                            class="p-2 rounded-lg text-gray-400 hover:text-red-500 transition"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div
            v-if="(activeFilter === 'all' && tasks.length > 0) || activeFilter === 'task'"
            class="flex flex-col gap-3"
        >
            <p
                v-if="tasks.length === 0"
                class="bg-white rounded-2xl border border-gray-100 py-10 text-center text-sm text-gray-500"
            >
                Todavía no hay tareas en esta carpeta.
            </p>

            <div
                v-for="task in tasks"
                :key="task.id"
                class="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
                <div class="flex items-start gap-3 min-w-0 flex-1">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-list-check fa-square-check text-[#8E8172] text-lg"></i>
                    </div>

                    <div class="min-w-0 flex-1">
                        <h3 class="text-sm font-semibold text-[#2D2926] break-words">
                            {{ task.name }}
                        </h3>

                        <p
                            v-if="task.description"
                            class="text-xs text-gray-500 mt-1 break-words"
                        >
                            {{ task.description }}
                        </p>

                        <div class="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                            <span>
                                <i class="fa-regular fa-calendar mr-1"></i>
                                {{ formatDate(task.due_date) }}
                            </span>

                            <span>
                                <i class="fa-regular fa-user mr-1"></i>
                                {{ getAssigneeName(task.assignee_id || task.assignee) }}
                            </span>
                        </div>

                        <span
                            class="inline-block mt-3 px-3 py-1 rounded-full text-xs"
                            :class="{
                                'bg-yellow-50 text-yellow-700': task.status === 'pending',
                                'bg-blue-50 text-blue-700': task.status === 'in_progress',
                                'bg-green-50 text-green-700': task.status === 'completed'
                            }"
                        >
                            {{
                                task.status === 'completed'
                                    ? 'Completada'
                                    : task.status === 'in_progress'
                                        ? 'En progreso'
                                        : 'Pendiente'
                            }}
                        </span>
                    </div>
                </div>

                <div class="flex items-center justify-between sm:justify-end gap-3 sm:gap-5 w-full sm:w-auto pl-13 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                    <p class="text-xs sm:text-sm text-gray-400 truncate">
                        {{ getCreatorName(task) }} · {{ formatDate(task.created_at || task.uploaded_at) }}
                    </p>

                    <div class="flex items-center gap-1 shrink-0">
                        <button
                            @click="emit('edit-task', task)"
                            title="Editar tarea"
                            class="p-2 rounded-lg text-gray-400 hover:text-[#34A46A] transition"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button
                            @click="emit('delete', task)"
                            title="Eliminar tarea"
                            class="p-2 rounded-lg text-gray-400 hover:text-red-500 transition"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div
            v-if="(activeFilter === 'all' && links.length > 0) || activeFilter === 'link'"
            class="flex flex-col gap-3"
        >
            <p
                v-if="links.length === 0"
                class="bg-white rounded-2xl border border-gray-100 py-10 text-center text-sm text-gray-500"
            >
                Todavía no hay enlaces en esta carpeta.
            </p>

            <div
                v-for="link in links"
                :key="link.id"
                class="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
                <div class="flex items-center gap-3 min-w-0 flex-1">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-link text-[#8E8172] text-lg"></i>
                    </div>

                    <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold text-[#2D2926] truncate">
                            {{ link.name }}
                        </p>

                        <a
                            v-if="link.url"
                            :href="link.url"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-xs sm:text-sm font-bold text-gray-400 mt-1 hover:text-[#0A88C4] transition truncate block"
                        >
                            {{ link.url }}
                        </a>

                        <p
                            v-if="link.description"
                            class="text-xs text-gray-500 mt-1 break-words"
                        >
                            {{ link.description }}
                        </p>
                    </div>
                </div>

                <div class="flex items-center justify-between sm:justify-end gap-3 sm:gap-5 w-full sm:w-auto pl-13 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                    <p class="text-xs sm:text-sm text-gray-400 truncate">
                        {{ getCreatorName(link) }} · {{ formatDate(link.created_at || link.uploaded_at) }}
                    </p>

                    <div class="flex items-center gap-1 shrink-0">
                        <button
                            @click="emit('edit-link', link)"
                            title="Editar enlace"
                            class="p-2 rounded-lg text-gray-400 hover:text-[#34A46A] transition"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button
                            @click="emit('delete', link)"
                            title="Eliminar enlace"
                            class="p-2 rounded-lg text-gray-400 hover:text-red-500 transition"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
    items: {
        type: Array,
        default: () => []
    },

    members: {
        type: Array,
        default: () => []
    },

    activeFilter: {
        type: String,
        default: 'all'
    }
})

const totalItems = computed(() => props.items.length);

const emit = defineEmits([
    'open',
    'edit-file',
    'edit-task',
    'edit-link',
    'delete'
])

const files = computed(() => {
    return props.items.filter(item => item.type === 'file')
})

const tasks = computed(() => {
    return props.items.filter(item => item.type === 'task')
})

const links = computed(() => {
    return props.items.filter(item => item.type === 'link')
})

const documents = computed(() => {
    return props.items.filter(item => item.type === 'document')
})

const getAssigneeName = (assigneeId) => {
    if (!assigneeId) return 'Sin asignar'

    const member = props.members.find(
        member => member.id === assigneeId
    )

    return member?.username || 'Sin asignar'
}

const getCreatorName = (item) => {
    const creator = item.uploaded_by || item.created_by

    if (!creator) return 'Desconocido'

    if (typeof creator === 'object') {
        return creator.username || 'Desconocido'
    }

    const member = props.members.find(
        member => member.id === creator
    )

    return member?.username || 'Desconocido'
}

const getFileIcon = (name = '') => {
    const extension = name.split('.').pop()?.toLowerCase()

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
        gif: 'fa-solid fa-file-image',
        svg: 'fa-solid fa-file-image',
        mp4: 'fa-solid fa-file-video',
        mp3: 'fa-solid fa-file-audio',
        zip: 'fa-solid fa-file-zipper',
        rar: 'fa-solid fa-file-zipper'
    }

    return icons[extension] || 'fa-solid fa-file'
}

const getFileExtension = (file) => {
    const originalName = file.storage_path?.split('/').pop() || ''
    const extension = originalName.split('.').pop()

    return extension && extension !== originalName
        ? extension.toUpperCase()
        : 'ARCHIVO'
}

const formatDate = (date) => {
    if (!date) return '-'

    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const [year, month, day] = date.split('-')
        return `${day}/${month}/${year}`
    }

    return new Date(date).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}
</script>