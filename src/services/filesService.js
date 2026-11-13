import { supabase } from './supabase.js'

function normalizeFile(row) {
  if (!row) return null
  return {
    ...row,
    name: row.name || 'Sin título',
    tags: Array.isArray(row.tags) ? row.tags : [],
    image_url: row.image_url || null,
    is_favorite: Boolean(row.is_favorite),
    updatedAt: row.updated_at || row.created_at
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function uploadOrEncodeImage(groupId, imageFile) {
  if (!imageFile) return null
  if (typeof imageFile === 'string') return imageFile

  try {
    const ext = imageFile.name?.split('.').pop() || 'png'
    const filePath = `${groupId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('files')
      .upload(filePath, imageFile, { upsert: true })

    if (!uploadError) {
      const { data } = supabase.storage.from('files').getPublicUrl(filePath)
      if (data?.publicUrl) return data.publicUrl
    }
  } catch {
    // Si el bucket "files" no está creado, guardar como Data URL
  }

  return await fileToDataUrl(imageFile)
}

export async function getGroupFiles(groupId) {
  const { data, error } = await supabase
    .from('files')
    .select('*')
    .eq('group_id', groupId)
    .is('archived_at', null)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []).map(normalizeFile)
}

export async function createFile({ groupId, name, tags = [], imageFile = null, content = '' }) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuario no autenticado')

  const cleanName = name.trim()
  const cleanTags = [...new Set(
    (Array.isArray(tags) ? tags : [])
      .map(t => t.trim())
      .filter(Boolean)
  )]

  const imageUrl = await uploadOrEncodeImage(groupId, imageFile)

  const payload = {
    group_id: groupId,
    name: cleanName,
    content,
    tags: cleanTags,
    image_url: imageUrl,
    is_favorite: false,
    created_by: user.id,
    updated_at: new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('files')
    .insert([payload])
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function updateFile(fileId, fields) {
  const updates = {
    ...fields,
    updated_at: new Date().toISOString()
  }

  if (updates.name) {
    updates.name = updates.name.trim()
  }

  if (updates.imageFile) {
    updates.image_url = await uploadOrEncodeImage(fields.group_id || 'general', updates.imageFile)
    delete updates.imageFile
  }

  const { data, error } = await supabase
    .from('files')
    .update(updates)
    .eq('id', fileId)
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function toggleFavoriteFile(fileId, isFavorite) {
  const { data, error } = await supabase
    .from('files')
    .update({ is_favorite: isFavorite })
    .eq('id', fileId)
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function duplicateFile(file) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuario no autenticado')

  const copyName = `${file.name} (copia)`
  const { data, error } = await supabase
    .from('files')
    .insert([{
      group_id: file.group_id,
      name: copyName,
      content: file.content || '',
      tags: Array.isArray(file.tags) ? [...file.tags] : [],
      image_url: file.image_url || null,
      is_favorite: false,
      created_by: user.id,
      updated_at: new Date().toISOString()
    }])
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function archiveFile(fileId) {
  const { data, error } = await supabase
    .from('files')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', fileId)
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function unarchiveFile(fileId) {
  const { data, error } = await supabase
    .from('files')
    .update({ archived_at: null })
    .eq('id', fileId)
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function fetchArchivedFiles() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuario no autenticado')

  const { data, error } = await supabase
    .from('files')
    .select('*, groups(name)')
    .not('archived_at', 'is', null)
    .is('deleted_at', null)
    .order('archived_at', { ascending: false })

  if (error) throw error
  return (data || []).map(row => ({
    ...normalizeFile(row),
    group_name: row.groups?.name || 'Grupo'
  }))
}

export async function softDeleteFile(fileId) {
  const { data, error } = await supabase
    .from('files')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', fileId)
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function restoreFile(fileId) {
  const { data, error } = await supabase
    .from('files')
    .update({ deleted_at: null })
    .eq('id', fileId)
    .select()
    .single()

  if (error) throw error
  return normalizeFile(data)
}

export async function fetchTrashedFiles() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuario no autenticado')

  const { data, error } = await supabase
    .from('files')
    .select('*, groups(name)')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false })

  if (error) throw error
  return (data || []).map(row => ({
    ...normalizeFile(row),
    group_name: row.groups?.name || 'Grupo'
  }))
}

export async function deleteFilePermanent(fileId) {
  const { error } = await supabase
    .from('files')
    .delete()
    .eq('id', fileId)

  if (error) throw error
  return true
}

export const deleteFile = softDeleteFile