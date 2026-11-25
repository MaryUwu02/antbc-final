import { supabase } from './supabase.js'

export const getGroupDocuments = async (groupId, folderId) => {
    const { data, error } = await supabase
        .from('group_documents')
        .select('*')
        .eq('group_id', groupId)
        .eq('folder_id', folderId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return data.map(document => ({
        ...document,
        type: 'document'
    }))
}

export const createGroupDocument = async (groupId, folderId, document) => {
    const { data: { user }, error: userError } =
        await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('No se encontró el usuario autenticado')

    const { data, error } = await supabase
        .from('group_documents')
        .insert({
            group_id: groupId,
            folder_id: folderId,
            name: document.name || 'Documento sin título',
            content: document.content || '',
            created_by: user.id
        })
        .select()
        .single()

    if (error) throw error

    return {
        ...data,
        type: 'document'
    }
}

export const getGroupDocument = async (documentId) => {
    const { data, error } = await supabase
        .from('group_documents')
        .select('*')
        .eq('id', documentId)
        .single()

    if (error) throw error

    return data
}

export const updateGroupDocument = async (documentId, updates) => {
    const { data, error } = await supabase
        .from('group_documents')
        .update({
            name: updates.name,
            content: updates.content,
            updated_at: new Date().toISOString()
        })
        .eq('id', documentId)
        .select()
        .single()

    if (error) throw error

    return data
}

export const deleteGroupDocument = async (documentId) => {
    const { error } = await supabase
        .from('group_documents')
        .delete()
        .eq('id', documentId)

    if (error) throw error
}