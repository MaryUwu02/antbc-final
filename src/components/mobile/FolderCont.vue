<template>
    <div class="w-full min-w-0 flex flex-col gap-5">

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full min-w-0">

            <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">

                <button
                    @click="activeFilter = 'all'"
                    :class="activeFilter === 'all'
                        ? 'bg-[#140E0C] text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'"
                    class="px-4 py-2 rounded-xl text-sm font-medium transition shrink-0"
                >
                    Todo
                </button>

                <button
                    @click="activeFilter = 'document'"
                    :class="activeFilter === 'document'
                        ? 'bg-[#140E0C] text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'"
                    class="px-4 py-2 rounded-xl text-sm font-medium transition shrink-0"
                >
                    Documentos
                </button>

                <button
                    @click="activeFilter = 'file'"
                    :class="activeFilter === 'file'
                        ? 'bg-[#140E0C] text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'"
                    class="px-4 py-2 rounded-xl text-sm font-medium transition shrink-0"
                >
                    Archivos
                </button>

                <button
                    @click="activeFilter = 'task'"
                    :class="activeFilter === 'task'
                        ? 'bg-[#140E0C] text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'"
                    class="px-4 py-2 rounded-xl text-sm font-medium transition shrink-0"
                >
                    Tareas
                </button>

                <button
                    @click="activeFilter = 'link'"
                    :class="activeFilter === 'link'
                        ? 'bg-[#140E0C] text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'"
                    class="px-4 py-2 rounded-xl text-sm font-medium transition shrink-0"
                >
                    Enlaces
                </button>

            </div>

            <div class="relative self-end sm:self-auto shrink-0">

                <button
                    @click="showMenu = !showMenu"
                    class="flex items-center gap-2 px-4 py-2.5 bg-[#E3562B] hover:bg-[#cf4922] text-white rounded-xl text-sm font-semibold transition whitespace-nowrap"
                >
                    <i class="fa-solid fa-plus"></i>
                    Agregar contenido
                    <i
                        class="fa-solid fa-chevron-down text-xs transition-transform duration-200"
                        :class="{ 'rotate-180': showMenu }"
                    ></i>
                </button>

                <transition name="fade-scale">
                    <div
                        v-if="showMenu"
                        class="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 z-30 overflow-hidden"
                    >
                        <button
                            @click="createItem('document')"
                            class="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            <i class="fa-solid fa-file-lines text-[#E3562B]"></i>
                            Crear documento
                        </button>

                        <button
                            @click="createItem('file')"
                            class="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            <i class="fa-solid fa-paperclip text-[#0099D9]"></i>
                            Subir archivo
                        </button>

                        <button
                            @click="createItem('task')"
                            class="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            <i class="fa-solid fa-list-check text-[#3CBF5E]"></i>
                            Crear tarea
                        </button>

                        <button
                            @click="createItem('link')"
                            class="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            <i class="fa-solid fa-link text-[#FFA500]"></i>
                            Agregar enlace
                        </button>
                    </div>
                </transition>
            </div>
        </div>

        <div
            v-if="showMenu"
            @click="showMenu = false"
            class="fixed inset-0 z-20"
        ></div>

        <MyFolderComp
            :items="props.items"
            :members="props.members"
            :active-filter="activeFilter"
            @open="openItem"
            @edit-file="editFile"
            @edit-task="editTask"
            @edit-link="editLink"
            @delete="confirmDelete"
        />

        <div
            v-if="activeFilter === 'all' && props.items.length === 0"
            class="bg-white rounded-2xl border border-gray-100 py-12 px-5 text-center"
        >
            <p class="text-sm font-medium text-[#2D2926]">
                Todavía no hay contenido en esta carpeta.
            </p>

            <p class="text-xs text-gray-400 mt-2">
                Los documentos, archivos, tareas y enlaces que agregues aparecerán acá.
            </p>
        </div>

        <AddFileModal
            v-if="showFileModal"
            @close="showFileModal = false"
            @save="saveItem"
        />

        <AddTaskModal
            v-if="showTaskModal"
            :members="props.members"
            @close="showTaskModal = false"
            @save="saveItem"
        />

        <AddLinkModal
            v-if="showLinkModal"
            @close="showLinkModal = false"
            @save="saveItem"
        />

        <DeleteModal
            v-if="showDeleteModal"
            :item="itemToDelete"
            :loading="deleting"
            @close="cancelDelete"
            @confirm="deleteItem"
        />

        <EditFileModal
            v-if="showEditFileModal && fileToEdit"
            :file="fileToEdit"
            @close="showEditFileModal = false"
            @save="saveFileChanges"
        />

        <EditLinkModal
            v-if="showEditLinkModal && linkToEdit"
            :link="linkToEdit"
            @close="showEditLinkModal = false"
            @save="saveLinkChanges"
        />

        <EditTaskModal
            v-if="showEditTaskModal && taskToEdit"
            :task="taskToEdit"
            :members="props.members"
            @close="showEditTaskModal = false"
            @save="saveTaskChanges"
        />

        <PremiumLimitModal
            v-if="showLimitModal"
            :current-count="props.items.length"
            :max-items="MAX_ITEMS"
            @close="showLimitModal = false"
        />

    </div>
</template>

<script setup>
import { ref } from 'vue'

import PremiumLimitModal from '../PremiumLimitModal.vue'
import MyFolderComp from './MyFolderComp.vue'
import AddFileModal from '../AddFileModal.vue'
import AddTaskModal from '../AddTaskModal.vue'
import AddLinkModal from '../AddLinkModal.vue'
import DeleteModal from '../DeleteModal.vue'
import EditFileModal from '../EditFileModal.vue'
import EditLinkModal from '../EditLinkModal.vue'
import EditTaskModal from '../EditTaskModal.vue'

const props = defineProps({
    items: {
        type: Array,
        default: () => []
    },
    members: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits([
    'create',
    'open',
    'edit',
    'delete'
])

const activeFilter = ref('all')
const showLimitModal = ref(false)

const showMenu = ref(false)
const showFileModal = ref(false)
const showTaskModal = ref(false)
const showLinkModal = ref(false)

const showDeleteModal = ref(false)
const itemToDelete = ref(null)
const deleting = ref(false)

const showEditFileModal = ref(false)
const fileToEdit = ref(null)
const showEditLinkModal = ref(false)
const linkToEdit = ref(null)
const showEditTaskModal = ref(false)
const taskToEdit = ref(null)

const MAX_ITEMS = 10

function createItem(type) {
    showMenu.value = false

    if (props.items.length >= MAX_ITEMS) {
        showLimitModal.value = true
        return
    }

    if (type === 'file') {
        showFileModal.value = true
    }

    if (type === 'task') {
        showTaskModal.value = true
    }

    if (type === 'link') {
        showLinkModal.value = true
    }

    if (type === 'document') {
        emit('create', { type: 'document' })
    }
}

function saveItem(item) {
    if (props.items.length >= MAX_ITEMS) {
        showFileModal.value = false
        showTaskModal.value = false
        showLinkModal.value = false

        showLimitModal.value = true
        return
    }

    emit('create', item)

    showFileModal.value = false
    showTaskModal.value = false
    showLinkModal.value = false
}

function openItem(item) {
    emit('open', item)
}

function editFile(file) {
    fileToEdit.value = { ...file }
    showEditFileModal.value = true
}

function saveFileChanges(updatedFile) {
    emit('edit', updatedFile)

    showEditFileModal.value = false
    fileToEdit.value = null
}

function editLink(link) {
    linkToEdit.value = { ...link }
    showEditLinkModal.value = true
}

function saveLinkChanges(updatedLink) {
    emit('edit', updatedLink)

    showEditLinkModal.value = false
    linkToEdit.value = null
}

function editTask(task) {
    taskToEdit.value = { ...task }
    showEditTaskModal.value = true
}

function saveTaskChanges(updatedTask) {
    emit('edit', updatedTask)

    showEditTaskModal.value = false
    taskToEdit.value = null
}

function confirmDelete(item) {
    itemToDelete.value = item
    showDeleteModal.value = true
}

function cancelDelete() {
    showDeleteModal.value = false
    itemToDelete.value = null
}

function deleteItem() {
    if (!itemToDelete.value) return

    emit('delete', itemToDelete.value)

    showDeleteModal.value = false
    itemToDelete.value = null
}
</script>

<style scoped>
.no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

.no-scrollbar::-webkit-scrollbar {
    display: none;
}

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