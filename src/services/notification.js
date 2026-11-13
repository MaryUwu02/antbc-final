import { supabase } from './supabase'

const NOTI_SEEN_PREFIX = 'antbc_notifications_seen_at_'
const CHAT_SEEN_PREFIX = 'antbc_chats_seen_at_'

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

// Solo cambios significativos en grupos (tabla notifications)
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

// Solo mensajes nuevos en chats grupales (tabla messages)
export async function fetchUnreadChatsSummary() {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { userId: null, groupIds: [], ids: [] }
    }

    const groupIds = await fetchUserGroupIds(user.id)
    let lastChatSeenAt = getChatsSeenAt(user.id)

    // Si es la primera vez que se inicia sesión, tomar el momento actual como base
    if (!lastChatSeenAt) {
        lastChatSeenAt = new Date().toISOString()
        localStorage.setItem(`${CHAT_SEEN_PREFIX}${user.id}`, lastChatSeenAt)
        return { userId: user.id, groupIds, ids: [] }
    }

    if (groupIds.length === 0) {
        return { userId: user.id, groupIds: [], ids: [] }
    }

    const { data, error } = await supabase
        .from('messages')
        .select('id, created_at')
        .in('group_id', groupIds)
        .neq('user_id', user.id)
        .gt('created_at', lastChatSeenAt)
        .order('created_at', { ascending: false })

    if (error) throw error

    return {
        userId: user.id,
        groupIds,
        ids: (data || []).map(m => String(m.id))
    }
}

export async function fetchNotifications() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Usuario no autenticado");
    }

    const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", {
            ascending: false
        });

    if (error) throw error;

    return data;
}

export async function deleteNotification(notificationId) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Usuario no autenticado");
    }

    const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("notification_id", notificationId)
        .eq("user_id", user.id);

    if (error) throw error;

    return true;
}

export async function createNotification({
    user_id,
    group_id = null,
    type,
    message,
    created_by = null,
}) {
    const { error } = await supabase
        .from("notifications")
        .insert({
            user_id,
            group_id,
            type,
            message,
            created_by,
        });

    if (error) throw error;

    return true;
}