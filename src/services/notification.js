import { supabase } from './supabase'

const NOTI_SEEN_PREFIX = 'antbc_notifications_seen_at_'
const CHAT_SEEN_PREFIX = 'antbc_chats_seen_at_'
const GROUP_CHAT_SEEN_PREFIX = 'antbc_group_chat_seen_at_'
const EDIT_COOLDOWN_MS = 2 * 60 * 1000
const editNotiTimestamps = new Map()

function resolveMaxIsoTimestamp(latestTimestamp = null) {
    const nowMs = Date.now()
    const latestMs = latestTimestamp ? new Date(latestTimestamp).getTime() : 0
    return new Date(Math.max(nowMs, Number.isNaN(latestMs) ? 0 : latestMs)).toISOString()
}

export function getNotificationsSeenAt(userId) {
    if (!userId || typeof localStorage === 'undefined') return null
    return localStorage.getItem(`${NOTI_SEEN_PREFIX}${userId}`)
}

export function markNotificationsAsSeen(userId, latestTimestamp = null) {
    if (!userId || typeof localStorage === 'undefined') return
    const iso = resolveMaxIsoTimestamp(latestTimestamp)
    localStorage.setItem(`${NOTI_SEEN_PREFIX}${userId}`, iso)
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notifications-seen'))
    }
}

export function getChatsSeenAt(userId) {
    if (!userId || typeof localStorage === 'undefined') return null
    return localStorage.getItem(`${CHAT_SEEN_PREFIX}${userId}`)
}

export function markChatsAsSeen(userId, latestTimestamp = null) {
    if (!userId || typeof localStorage === 'undefined') return
    const iso = resolveMaxIsoTimestamp(latestTimestamp)
    localStorage.setItem(`${CHAT_SEEN_PREFIX}${userId}`, iso)
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('chats-seen'))
    }
}

export function getGroupChatSeenAt(userId, groupId) {
    if (!userId || !groupId || typeof localStorage === 'undefined') return null
    return (
        localStorage.getItem(`${GROUP_CHAT_SEEN_PREFIX}${userId}_${groupId}`) ||
        getChatsSeenAt(userId)
    )
}

export function markGroupChatAsSeen(userId, groupId, latestTimestamp = null) {
    if (!userId || !groupId || typeof localStorage === 'undefined') return
    const iso = resolveMaxIsoTimestamp(latestTimestamp)
    localStorage.setItem(`${GROUP_CHAT_SEEN_PREFIX}${userId}_${groupId}`, iso)
    if (typeof window !== 'undefined') {
        window.dispatchEvent(
            new CustomEvent('group-chat-seen', { detail: { groupId, seenAt: iso } })
        )
    }
}

export async function fetchUnreadCountsByGroup(userId, groupIds = []) {
    if (!userId || !Array.isArray(groupIds) || groupIds.length === 0) {
        return {}
    }

    const cleanGroupIds = [...new Set(groupIds.filter(Boolean))]
    if (cleanGroupIds.length === 0) return {}

    let baseSeenAt = getChatsSeenAt(userId)
    if (!baseSeenAt) {
        baseSeenAt = new Date().toISOString()
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(`${CHAT_SEEN_PREFIX}${userId}`, baseSeenAt)
        }
    }

    const seenMap = {}
    let oldestIso = baseSeenAt

    cleanGroupIds.forEach(gid => {
        const groupSeen = getGroupChatSeenAt(userId, gid) || baseSeenAt
        seenMap[gid] = groupSeen
        if (new Date(groupSeen).getTime() < new Date(oldestIso).getTime()) {
            oldestIso = groupSeen
        }
    })

    const { data, error } = await supabase
        .from('messages')
        .select('id, group_id, created_at')
        .in('group_id', cleanGroupIds)
        .neq('user_id', userId)
        .gt('created_at', oldestIso)
        .order('created_at', { ascending: false })

    if (error) throw error

    const counts = {}
    ;(data || []).forEach(msg => {
        const groupSeen = seenMap[msg.group_id] || baseSeenAt
        if (new Date(msg.created_at).getTime() > new Date(groupSeen).getTime()) {
            counts[msg.group_id] = (counts[msg.group_id] || 0) + 1
        }
    })

    return counts
}

export async function fetchUserGroupIds(userId) {
    const [{ data: owned }, { data: memberships }] = await Promise.all([
        supabase
            .from('groups')
            .select('group_id')
            .eq('owner_id', userId)
            .is('deleted_at', null)
            .is('archived_at', null),
        supabase
            .from('group_members')
            .select('group_id')
            .eq('user_id', userId)
    ])

    const ids = new Set([
        ...(owned || []).map(g => g.group_id),
        ...(memberships || []).map(m => m.group_id)
    ])

    return Array.from(ids).filter(Boolean)
}

export async function fetchUnreadNotificationsSummary() {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { userId: null, ids: [] }
    }

    const lastSeenAt = getNotificationsSeenAt(user.id)

    let query = supabase
        .from('notifications')
        .select('notification_id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    if (lastSeenAt) {
        query = query.gt('created_at', lastSeenAt)
    }

    const { data, error } = await query
    if (error) throw error

    return {
        userId: user.id,
        ids: (data || []).map(n => String(n.notification_id))
    }
}

export async function fetchUnreadChatsSummary() {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { userId: null, groupIds: [], ids: [] }
    }

    const groupIds = await fetchUserGroupIds(user.id)
    let lastChatSeenAt = getChatsSeenAt(user.id)

    if (!lastChatSeenAt) {
        lastChatSeenAt = new Date().toISOString()
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(`${CHAT_SEEN_PREFIX}${user.id}`, lastChatSeenAt)
        }
        return { userId: user.id, groupIds, ids: [] }
    }

    if (groupIds.length === 0) {
        return { userId: user.id, groupIds: [], ids: [] }
    }

    const seenMap = {}
    let oldestIso = lastChatSeenAt

    groupIds.forEach(gid => {
        const gSeen = getGroupChatSeenAt(user.id, gid) || lastChatSeenAt
        seenMap[gid] = gSeen
        if (new Date(gSeen).getTime() < new Date(oldestIso).getTime()) {
            oldestIso = gSeen
        }
    })

    const { data, error } = await supabase
        .from('messages')
        .select('id, group_id, created_at')
        .in('group_id', groupIds)
        .neq('user_id', user.id)
        .gt('created_at', oldestIso)
        .order('created_at', { ascending: false })

    if (error) throw error

    const unreadIds = (data || [])
        .filter(m => {
            const gSeen = seenMap[m.group_id] || lastChatSeenAt
            return new Date(m.created_at).getTime() > new Date(gSeen).getTime()
        })
        .map(m => String(m.id))

    return {
        userId: user.id,
        groupIds,
        ids: unreadIds
    }
}

export async function fetchNotifications() {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Usuario no autenticado')
    }

    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', {
            ascending: false
        })

    if (error) throw error

    return data
}

export async function deleteNotification(notificationId) {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Usuario no autenticado')
    }

    const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('notification_id', notificationId)
        .eq('user_id', user.id)

    if (error) throw error

    return true
}

export async function createNotification({
    user_id,
    group_id = null,
    type,
    message,
    created_by = null,
}) {
    const { error } = await supabase
        .from('notifications')
        .insert({
            user_id,
            group_id,
            type,
            message,
            created_by,
        })

    if (error) throw error

    return true
}

async function insertNotificationsForGroup({ groupId, actorId, type, message }) {
    const [{ data: groupData }, { data: membersData }] = await Promise.all([
        supabase
            .from('groups')
            .select('owner_id')
            .eq('group_id', groupId)
            .maybeSingle(),
        supabase
            .from('group_members')
            .select('user_id')
            .eq('group_id', groupId)
    ])

    const recipientIds = new Set([
        groupData?.owner_id,
        ...(membersData || []).map(m => m.user_id)
    ])
    recipientIds.delete(actorId)
    recipientIds.delete(null)
    recipientIds.delete(undefined)

    if (recipientIds.size === 0) return false

    const rows = Array.from(recipientIds).map(uid => ({
        user_id: uid,
        group_id: groupId,
        type,
        message,
        created_by: actorId
    }))

    const { error } = await supabase.from('notifications').insert(rows)
    if (error) {
        console.error('Error insertando notificaciones en Supabase:', error.message)
        return false
    }

    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notifications-updated'))
    }
    return true
}

export async function notifyGroupActivity({
    groupId = null,
    fileId = null,
    type,
    itemName = '',
    targetUserId = null
}) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false

    let resolvedGroupId = groupId
    let resolvedItemName = itemName?.trim() || ''

    if ((!resolvedGroupId || !resolvedItemName) && fileId) {
        const { data: fileRow } = await supabase
            .from('files')
            .select('group_id, name')
            .eq('id', fileId)
            .maybeSingle()

        if (fileRow) {
            resolvedGroupId = resolvedGroupId || fileRow.group_id
            resolvedItemName = resolvedItemName || fileRow.name || ''
        }
    }

    if (!resolvedGroupId) return false

    if (type === 'document_updated') {
        const throttleKey = `${user.id}_${resolvedGroupId}_${fileId || resolvedItemName}`
        const lastSent = editNotiTimestamps.get(throttleKey) || 0
        if (Date.now() - lastSent < EDIT_COOLDOWN_MS) {
            return true
        }
        editNotiTimestamps.set(throttleKey, Date.now())
    }

    const [{ data: profile }, { data: group }, targetRes] = await Promise.all([
        supabase
            .from('profiles')
            .select('username')
            .eq('id', user.id)
            .maybeSingle(),
        supabase
            .from('groups')
            .select('name')
            .eq('group_id', resolvedGroupId)
            .maybeSingle(),
        targetUserId
            ? supabase
                .from('profiles')
                .select('username')
                .eq('id', targetUserId)
                .maybeSingle()
            : Promise.resolve({ data: null })
    ])

    const actorName = profile?.username?.trim() || 'Un integrante'
    const targetName = targetRes?.data?.username?.trim() || 'Un integrante'
    const groupName = group?.name?.trim() || 'el grupo'

    const templates = {
        member_joined: `${actorName} se unió a ${groupName}.`,
        member_left: `${actorName} abandonó ${groupName}.`,
        member_kicked: `${actorName} expulsó a ${targetName} de ${groupName}.`,
        document_created: `${actorName} creó el documento${resolvedItemName ? ` "${resolvedItemName}"` : ''} en ${groupName}.`,
        document_updated: `${actorName} editó el documento${resolvedItemName ? ` "${resolvedItemName}"` : ''} en ${groupName}.`,
        task_created: `${actorName} creó una tarea${resolvedItemName ? ` "${resolvedItemName}"` : ''} en ${groupName}.`,
        file_uploaded: `${actorName} subió el archivo${resolvedItemName ? ` "${resolvedItemName}"` : ''} en ${groupName}.`,
        link_added: `${actorName} compartió el enlace${resolvedItemName ? ` "${resolvedItemName}"` : ''} en ${groupName}.`
    }

    const message = templates[type] || `${actorName} realizó una actualización en ${groupName}.`

    return await insertNotificationsForGroup({
        groupId: resolvedGroupId,
        actorId: user.id,
        type,
        message
    })
}

export async function notifyDocumentEdited({ groupId = null, fileId = null, documentName = '' }) {
    return await notifyGroupActivity({
        groupId,
        fileId,
        type: 'document_updated',
        itemName: documentName
    })
}