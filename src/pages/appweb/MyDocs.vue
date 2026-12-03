<template>
    <div class="flex min-h-screen w-full overflow-x-hidden bg-white">
        <NavMobile />

        <main class="flex-1 min-w-0 px-4 sm:px-6 pt-20 pb-24 md:pt-6 md:pb-6">
            <HeaderDocs
                v-if="group && file"
                :group="group"
                :file="file"
                :items="items"
            />

            <FolderCont
                :items="items"
                :members="members"
                @create="handleCreate"
                @open="handleOpen"
                @edit="handleEdit"
                @delete="handleDelete"
            />
        </main>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../../services/supabase.js'
import { getGroupTasks, createGroupTask, updateGroupTask } from '../../services/groupTask.js'
import { getGroupLinks, createGroupLink, updateGroupLink } from '../../services/groupLinks.js'
import { getGroupFiles, createGroupFile, updateGroupFile, getGroupFileUrl } from '../../services/groupFiles.js'
import { getGroupDocuments, createGroupDocument } from '../../services/groupDocuments.js'
import { notifyGroupActivity, notifyDocumentEdited } from '../../services/notification.js'

import HeaderDocs from '../../components/mobile/HeaderDocs.vue'
import NavMobile from '../../components/mobile/NavMobile.vue'
import FolderCont from '../../components/mobile/FolderCont.vue'

const route = useRoute()
const router = useRouter()

const group = ref(null)
const file = ref(null)
const items = ref([])
const members = ref([])

const loadFile = async () => {
    const { data: fileData, error: fileError } = await supabase
        .from('files')
        .select('*')
        .eq('id', route.params.id)
        .single()

    if (fileError) {
        console.error('Error al cargar archivo:', fileError)
        return
    }

    file.value = fileData

    const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('*')
        .eq('group_id', fileData.group_id)
        .single()

    if (groupError) {
        console.error('Error al cargar grupo:', groupError)
        return
    }

    group.value = groupData
}

const loadContent = async () => {
    try {
        const folderId = route.params.id
        const groupId = group.value.group_id

        const [tasks, links, files, documents] = await Promise.all([
            getGroupTasks(folderId),
            getGroupLinks(folderId),
            getGroupFiles(folderId),
            getGroupDocuments(groupId, folderId)
        ])

        items.value = [
            ...documents,
            ...tasks,
            ...links,
            ...files
        ]
    } catch (error) {
        console.error('Error al cargar el contenido:', error)
    }
}

const loadMembers = async () => {
    try {
        if (!group.value) return

        const { data: groupMembers, error: membersError } = await supabase
            .from('group_members')
            .select('user_id')
            .eq('group_id', group.value.group_id)

        if (membersError) throw membersError

        if (!groupMembers || groupMembers.length === 0) {
            members.value = []
            return
        }

        const userIds = groupMembers.map(member => member.user_id)

        const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .in('id', userIds)

        if (profilesError) throw profilesError

        members.value = profiles.map(profile => ({
            id: profile.id,
            username: profile.username,
            avatar_url: profile.avatar_url
        }))
    } catch (error) {
        console.error('Error al cargar integrantes:', error)
    }
}

const handleCreate = async (newItem) => {
    try {
        if (!group.value || !file.value) {
            throw new Error('No se pudo identificar el grupo o la carpeta')
        }

        const groupId = group.value.group_id
        const folderId = route.params.id

        if (newItem.type === 'task') {
            const createdTask = await createGroupTask(
                groupId,
                folderId,
                newItem
            )

            items.value = [createdTask, ...items.value]

            notifyGroupActivity({
                groupId,
                type: 'task_created',
                itemName: createdTask?.name || newItem.name || ''
            }).catch(() => {})

            return
        }

        if (newItem.type === 'link') {
            const createdLink = await createGroupLink(
                groupId,
                folderId,
                newItem
            )

            items.value = [createdLink, ...items.value]

            notifyGroupActivity({
                groupId,
                type: 'link_added',
                itemName: createdLink?.name || newItem.name || newItem.url || ''
            }).catch(() => {})

            return
        }

        if (newItem.type === 'file') {
            const createdFile = await createGroupFile(
                groupId,
                folderId,
                newItem
            )

            items.value = [createdFile, ...items.value]

            notifyGroupActivity({
                groupId,
                type: 'file_uploaded',
                itemName: createdFile?.name || newItem.name || ''
            }).catch(() => {})

            return
        }

        if (newItem.type === 'document') {
            const createdDocument = await createGroupDocument(
                groupId,
                folderId,
                {
                    name: 'Documento sin título',
                    content: ''
                }
            )

            items.value = [createdDocument, ...items.value]

            notifyGroupActivity({
                groupId,
                type: 'document_created',
                itemName: createdDocument?.name || 'Documento sin título'
            }).catch(() => {})

            router.push(
                `/mydocs/${folderId}/item/${createdDocument.id}`
            )

            return
        }

        console.log('Tipo de contenido no implementado:', newItem.type)
    } catch (error) {
        console.error('Error al crear contenido:', error)
        alert(error.message || 'No se pudo guardar el contenido')
    }
}

const handleDelete = async (item) => {
    if (!item?.id || !item?.type) return

    try {
        let table = ''

        switch (item.type) {
            case 'task':
                table = 'group_tasks'
                break
            case 'link':
                table = 'group_links'
                break
            case 'file':
                table = 'group_files'
                break
            case 'document':
                table = 'group_documents'
                break
            default:
                console.error('Tipo de contenido no reconocido:', item.type)
                return
        }

        const { error } = await supabase
            .from(table)
            .delete()
            .eq('id', item.id)

        if (error) throw error

        items.value = items.value.filter(
            currentItem =>
                !(currentItem.id === item.id && currentItem.type === item.type)
        )
    } catch (error) {
        console.error('Error al eliminar contenido:', error)
        alert('No se pudo eliminar el documento.')
    }
}

const handleOpen = async (item) => {
    try {
        if (item.type === 'document') {
            router.push(`/mydocs/${route.params.id}/item/${item.id}`)
            return
        }

        if (item.type === 'file') {
            const url = await getGroupFileUrl(item.storage_path)
            window.open(url, '_blank', 'noopener,noreferrer')
            return
        }

        console.log('Abrir contenido:', item)
    } catch (error) {
        console.error('Error al abrir contenido:', error)
        alert('No se pudo abrir el contenido')
    }
}

const handleEdit = async (updatedItem) => {
    try {
        let savedItem

        if (updatedItem.type === 'task') {
            savedItem = await updateGroupTask(updatedItem.id, {
                name: updatedItem.name,
                description: updatedItem.description,
                assignee_id: updatedItem.assignee || null,
                status: updatedItem.status,
                due_date: updatedItem.due_date
            })
        } else if (updatedItem.type === 'link') {
            savedItem = await updateGroupLink(updatedItem.id, {
                name: updatedItem.name,
                url: updatedItem.url
            })
        } else if (updatedItem.type === 'file') {
            savedItem = await updateGroupFile(
                updatedItem.id,
                updatedItem
            )
        }

        if (savedItem) {
            items.value = items.value.map(item =>
                item.id === savedItem.id && item.type === savedItem.type
                    ? savedItem
                    : item
            )

            if (group.value?.group_id) {
                notifyDocumentEdited({
                    groupId: group.value.group_id,
                    fileId: `${savedItem.type}_${savedItem.id}`,
                    documentName: savedItem.name || updatedItem.name || ''
                }).catch(() => {})
            }
        }
    } catch (error) {
        console.error('Error al editar el elemento:', error)
        alert('No se pudieron guardar los cambios.')
    }
}

onMounted(async () => {
    await loadFile()

    if (!file.value || !group.value) return

    await Promise.all([
        loadContent(),
        loadMembers()
    ])
})
</script>