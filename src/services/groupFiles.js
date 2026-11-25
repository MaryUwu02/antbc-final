import { supabase } from './supabase.js'

export async function getGroupFiles(folderId) {
    const { data, error } = await supabase
        .from('group_files')
        .select('*')
        .eq('folder_id', folderId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map(file => ({
        ...file,
        type: 'file'
    }))
}

export async function createGroupFile(groupId, folderId, fileData) {
    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('Usuario no autenticado')

    if (!fileData.file) {
        throw new Error('No se seleccionó ningún archivo')
    }

    if (!fileData.name?.trim()) {
        throw new Error('Ingresá un nombre para el archivo')
    }

    const originalName = fileData.file.name

    const safeName = originalName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9._-]/g, '_')

    const storagePath =
        `${groupId}/${folderId}/${crypto.randomUUID()}_${safeName}`

    const { error: uploadError } = await supabase.storage
        .from('group-files')
        .upload(storagePath, fileData.file)

    if (uploadError) throw uploadError

    const { data, error } = await supabase
        .from('group_files')
        .insert({
            group_id: groupId,
            folder_id: folderId,
            name: fileData.name.trim(),
            storage_path: storagePath,
            mime_type: fileData.file.type || null,
            size: fileData.file.size,
            created_by: user.id
        })
        .select()
        .single()

    if (error) {
        await supabase.storage
            .from('group-files')
            .remove([storagePath])

        throw error
    }

    return {
        ...data,
        type: 'file'
    }
}

export async function updateGroupFile(fileId, updatedFile) {

    const { data: currentFile, error: fetchError } = await supabase
        .from('group_files')
        .select('*')
        .eq('id', fileId)
        .single()

    if (fetchError) throw fetchError

    const updateData = {
        name: updatedFile.name.trim()
    }

    let newStoragePath = null

    if (updatedFile.newFile) {
        const originalName = updatedFile.newFile.name

        const safeName = originalName
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9._-]/g, '_')

        newStoragePath =
            `${currentFile.group_id}/${currentFile.folder_id}/${crypto.randomUUID()}_${safeName}`

        const { error: uploadError } = await supabase.storage
            .from('group-files')
            .upload(newStoragePath, updatedFile.newFile)

        if (uploadError) throw uploadError

        updateData.storage_path = newStoragePath
        updateData.mime_type = updatedFile.newFile.type || null
        updateData.size = updatedFile.newFile.size
    }

    const { data, error: updateError } = await supabase
        .from('group_files')
        .update(updateData)
        .eq('id', fileId)
        .select()
        .single()

    if (updateError) {
        if (newStoragePath) {
            await supabase.storage
                .from('group-files')
                .remove([newStoragePath])
        }

        throw updateError
    }

    if (newStoragePath && currentFile.storage_path) {
        const { error: removeError } = await supabase.storage
            .from('group-files')
            .remove([currentFile.storage_path])

        if (removeError) {
            console.warn(
                'El archivo se actualizó, pero no se pudo eliminar el archivo anterior:',
                removeError
            )
        }
    }

    return {
        ...data,
        type: 'file'
    }
}

export async function getGroupFileUrl(storagePath) {
    const { data, error } = await supabase.storage
        .from('group-files')
        .createSignedUrl(storagePath, 3600)

    if (error) throw error

    return data.signedUrl
}

export async function deleteGroupFile(file) {
    const { error: storageError } = await supabase.storage
        .from('group-files')
        .remove([file.storage_path])

    if (storageError) throw storageError

    const { error } = await supabase
        .from('group_files')
        .delete()
        .eq('id', file.id)

    if (error) throw error

    return true
}