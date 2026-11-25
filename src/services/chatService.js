import { supabase } from './supabase.js';

export async function fetchGroupMemberProfiles(groupId) {
    if (!groupId) return {};

    const { data: members, error } = await supabase
        .from('group_members')
        .select('user_id')
        .eq('group_id', groupId);

    if (error || !members?.length) return {};

    const userIds = [...new Set(members.map(m => m.user_id).filter(Boolean))];

    const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', userIds);

    return Object.fromEntries(
        (profiles || []).map(p => [p.id, p.username])
    );
}

export async function fetchGroupMessages(groupId) {
    if (!groupId) return [];

    const { data: messagesData, error } = await supabase
        .from('messages')
        .select('id, group_id, user_id, text, created_at')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error al cargar mensajes:', error);
        throw new Error(error.message);
    }

    const userIds = [...new Set((messagesData || []).map(m => m.user_id).filter(Boolean))];
    let profilesMap = {};

    if (userIds.length > 0) {
        const { data: profilesData } = await supabase
            .from('profiles')
            .select('id, username')
            .in('id', userIds);

        if (profilesData) {
            profilesMap = Object.fromEntries(
                profilesData.map(p => [p.id, p])
            );
        }
    }

    return (messagesData || []).map(msg => {
        const profile = profilesMap[msg.user_id] || null;
        return {
            ...msg,
            sender_name: profile?.username || 'Usuario',
            profiles: profile
        };
    });
}

export async function fetchNewGroupMessages(groupId, afterTimestamp) {
    if (!groupId) return [];

    let query = supabase
        .from('messages')
        .select('id, group_id, user_id, text, created_at')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

    if (afterTimestamp) {
        query = query.gt('created_at', afterTimestamp);
    }

    const { data: messagesData, error } = await query;
    if (error || !messagesData?.length) return [];

    const userIds = [...new Set(messagesData.map(m => m.user_id).filter(Boolean))];
    let profilesMap = {};

    if (userIds.length > 0) {
        const { data: profilesData } = await supabase
            .from('profiles')
            .select('id, username')
            .in('id', userIds);

        if (profilesData) {
            profilesMap = Object.fromEntries(
                profilesData.map(p => [p.id, p])
            );
        }
    }

    return messagesData.map(msg => {
        const profile = profilesMap[msg.user_id] || null;
        return {
            ...msg,
            sender_name: profile?.username || 'Usuario',
            profiles: profile
        };
    });
}

export async function sendMessage(groupId, text) {
    if (!groupId) {
        throw new Error('No se encontró el ID del grupo.');
    }

    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();

    if (userError) {
        throw new Error(userError.message);
    }

    if (!user) {
        throw new Error('Usuario no autenticado.');
    }

    let { data: profile } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('id', user.id)
        .maybeSingle();

    if (!profile) {
        const fallbackUsername =
            user.user_metadata?.username ||
            user.user_metadata?.name ||
            user.email?.split('@')[0] ||
            'Usuario';

        const { data: createdProfile, error: profileError } = await supabase
            .from('profiles')
            .upsert(
                { id: user.id, username: fallbackUsername },
                { onConflict: 'id' }
            )
            .select('id, username')
            .maybeSingle();

        if (profileError) {
            console.error('Error al crear el perfil:', profileError);
            throw new Error(profileError.message || 'No se pudo crear tu perfil de usuario.');
        }

        profile = createdProfile || { id: user.id, username: fallbackUsername };
    }

    const { data, error } = await supabase
        .from('messages')
        .insert({
            group_id: groupId,
            user_id: user.id,
            text,
        })
        .select('id, group_id, user_id, text, created_at')
        .single();

    if (error) {
        console.error('Error al enviar mensaje:', error);
        throw new Error(error.message || 'No se pudo enviar el mensaje.');
    }

    return {
        ...data,
        sender_name: profile?.username || 'Usuario',
        profiles: profile || null
    };
}

export function subscribeToNewMessage(groupId, callback) {
    const topic = `chat-group-${groupId}`;

    supabase.getChannels().forEach(ch => {
        if (ch.topic === `realtime:${topic}` || ch.topic === topic) {
            supabase.removeChannel(ch);
        }
    });

    const chatChannel = supabase
        .channel(topic, {
            config: {
                broadcast: { self: false }
            }
        })
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages'
            },
            payload => {
                if (payload?.new && payload.new.group_id === groupId) {
                    callback(payload.new);
                }
            }
        )
        .on(
            'broadcast',
            { event: 'new-message' },
            ({ payload }) => {
                if (payload && (!payload.group_id || payload.group_id === groupId)) {
                    callback(payload);
                }
            }
        )
        .subscribe();

    return chatChannel;
}

export async function removeChatChannel(channel) {
    if (channel) {
        await supabase.removeChannel(channel);
    }
}