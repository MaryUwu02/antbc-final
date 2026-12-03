<template>
    <div class="min-h-screen bg-[#F8F8F8] relative">

        <div class="bg-white border-b border-gray-200 px-5 py-5">
            <div class="max-w-5xl mx-auto flex items-center justify-between gap-4">

                <div class="relative group">
                    <button
                        type="button"
                        @click="goBack"
                        aria-label="Volver al grupo"
                        class="w-11 h-11 rounded-xl border border-[#e5dfd4]
                        bg-white text-[#8e867b] hover:text-[#4d4741]
                        hover:bg-[#faf8f3] flex items-center justify-center
                        transition-all duration-300"
                    >
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>

                    <span
                        class="absolute left-full top-1/2 -translate-y-1/2 ml-3
                        px-3 py-1.5 rounded-lg bg-black
                        text-white text-sm opacity-0 group-hover:opacity-100
                        pointer-events-none transition-all duration-200
                        whitespace-nowrap z-50 shadow-md"
                    >
                        Volver al grupo
                    </span>
                </div>

                <div class="flex items-center gap-2 text-xs text-gray-400">
                    <span v-if="saveStatus === 'saved'" class="flex items-center gap-1">
                        <i class="fa-solid fa-cloud-check text-[#3CBF5E]"></i>
                        Guardado
                    </span>

                    <span v-else-if="saveStatus === 'saving'">
                        <i class="fa-solid fa-circle-notch fa-spin mr-1"></i>
                        Guardando...
                    </span>

                    <span v-else-if="saveStatus === 'error'" class="text-red-500">
                        Error al guardar
                    </span>
                </div>

            </div>
        </div>

        <main class="max-w-5xl mx-auto px-5 py-8">

            <div v-if="loading" class="text-center py-16 text-gray-400">
                Cargando documento...
            </div>

            <div v-else-if="loadError" class="text-center py-16">
                <p class="text-red-500 mb-4">{{ loadError }}</p>

                <button
                    @click="goBack"
                    class="text-[#E3562B] hover:underline"
                >
                    Volver al grupo
                </button>
            </div>

            <template v-else>
                <div class="mb-6">
                    <input
                        v-model="title"
                        type="text"
                        placeholder="Documento sin título"
                        class="w-full text-3xl font-bold text-[#2D2926]
                        bg-transparent outline-none placeholder:text-gray-300"
                    />
                </div>

                <DocEditorCont :editor="editor" />

                <div class="flex justify-end mt-5">
                    <button
                        @click="saveDocument"
                        :disabled="saveStatus === 'saving'"
                        class="flex items-center gap-2 px-5 py-2.5
                        bg-[#E3562B] hover:bg-[#cf4922]
                        disabled:opacity-60 text-white rounded-xl
                        text-sm font-semibold transition"
                    >
                        <i class="fa-solid fa-floppy-disk"></i>
                        Guardar documento
                    </button>
                </div>
            </template>

        </main>
    </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../../services/supabase.js'
import { notifyDocumentEdited } from '../../services/notification.js'

import { useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'

import DocEditorCont from '../../components/mobile/DocEditorCont.vue'

import { getGroupDocument, updateGroupDocument } from '../../services/groupDocuments.js'

const route = useRoute()
const router = useRouter()

const folderId = route.params.id
const itemId = route.params.itemId

const title = ref('Documento sin título')
const saveStatus = ref('saved')
const loading = ref(true)
const loadError = ref('')
const groupId = ref(null)

let saveTimer = null
let isLoadingDocument = true

const editor = useEditor({
    extensions: [
        StarterKit,
        TextAlign.configure({
            types: ['heading', 'paragraph'],
            alignments: ['left', 'center', 'right', 'justify'],
            defaultAlignment: 'left'
        })
    ],
    content: '',
    onUpdate: () => {
        scheduleSave()
    }
})

const loadDocument = async () => {
    try {
        loading.value = true
        loadError.value = ''

        const documentData = await getGroupDocument(itemId)
        if (!documentData) {
            throw new Error('Documento no encontrado.')
        }

        const docFolderId = documentData.folder_id ?? documentData.file_id
        if (docFolderId != null && String(docFolderId) !== String(folderId)) {
            throw new Error('El documento no pertenece a esta carpeta.')
        }

        groupId.value = documentData.group_id || null

        if (!groupId.value && folderId) {
            const { data: folderRow } = await supabase
                .from('files')
                .select('group_id')
                .eq('id', folderId)
                .maybeSingle()

            groupId.value = folderRow?.group_id || null
        }

        title.value = documentData.name || 'Documento sin título'

        if (editor.value) {
            editor.value.commands.setContent(
                documentData.content || '',
                false
            )
        }
    } catch (error) {
        console.error('Error al cargar el documento:', error)
        loadError.value = error?.message || 'No se pudo cargar el documento.'
    } finally {
        loading.value = false
        isLoadingDocument = false
    }
}

const scheduleSave = () => {
    if (isLoadingDocument || loading.value || !editor.value) return

    saveStatus.value = 'saving'

    clearTimeout(saveTimer)

    saveTimer = setTimeout(() => {
        saveDocument()
    }, 800)
}

const saveDocument = async () => {
    if (isLoadingDocument || loading.value || !editor.value) return

    clearTimeout(saveTimer)
    saveTimer = null

    try {
        saveStatus.value = 'saving'

        const cleanTitle = title.value.trim() || 'Documento sin título'

        await updateGroupDocument(itemId, {
            name: cleanTitle,
            content: editor.value.getHTML()
        })

        saveStatus.value = 'saved'

        if (groupId.value) {
            notifyDocumentEdited({
                groupId: groupId.value,
                fileId: `doc_${itemId}`,
                documentName: cleanTitle
            }).catch(() => {})
        }
    } catch (error) {
        console.error('Error al guardar el documento:', error)
        saveStatus.value = 'error'
    }
}

watch(title, () => {
    scheduleSave()
})

const goBack = async () => {
    await saveDocument()
    router.push(`/mydocs/${folderId}`)
}

onMounted(() => {
    loadDocument()
})

onBeforeUnmount(() => {
    clearTimeout(saveTimer)

    if (saveTimer !== null) {
        saveDocument()
    }
})
</script>