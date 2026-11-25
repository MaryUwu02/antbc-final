import { supabase } from './supabase.js';
import { createNotification } from './notification';
import { capitalize } from '../utils/format.js';

export const MAX_GROUPS_PER_USER = 3;
export const MAX_MEMBERS_PER_GROUP = 5;

function generateCode(length = 6) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

export async function createGroup(name, due_date) {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  // 1. Verificar grupos creados por el usuario (sin usar head: true)
  const { data: ownedGroups, error: ownedError } = await supabase
    .from("groups")
    .select("group_id")
    .eq("owner_id", user.id)
    .is("deleted_at", null);

  if (ownedError) {
    throw new Error("No se pudo verificar el límite de grupos.");
  }

  // 2. Verificar también el total de grupos activos del usuario (creados + unidos)
  const currentGroups = await fetchGroups();

  if (
    (ownedGroups?.length || 0) >= MAX_GROUPS_PER_USER ||
    currentGroups.length >= MAX_GROUPS_PER_USER
  ) {
    const limitErr = new Error(
      `Alcanzaste el límite de ${MAX_GROUPS_PER_USER} grupos en el plan gratuito. Pasate al Plan Premium para crear grupos ilimitados.`
    );
    limitErr.code = "LIMIT_REACHED";
    throw limitErr;
  }

  // Asegurar que el creador tenga fila en "profiles"
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!existingProfile) {
    const fallbackUsername =
      user.user_metadata?.username ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Usuario";

    await supabase
      .from("profiles")
      .upsert({ id: user.id, username: fallbackUsername }, { onConflict: "id" });
  }

  const invitation_code = generateCode(6);
  
  const { data, error } = await supabase
    .from('groups')
    .insert({
      name: capitalize(name),
      due_date: due_date || null,
      owner_id: user.id,
      invitation_code
    })
    .select()
    .single();

  if (error) {
    if (error.message?.includes("LIMIT_REACHED")) {
      const limitErr = new Error(
        `Alcanzaste el límite de ${MAX_GROUPS_PER_USER} grupos en el plan gratuito. Pasate al Plan Premium para crear grupos ilimitados.`
      );
      limitErr.code = "LIMIT_REACHED";
      throw limitErr;
    }
    throw error;
  }

  const { error: memberError } = await supabase
    .from("group_members")
    .insert({
      group_id: data.group_id,
      user_id: user.id,
    });

  if (memberError) throw memberError;

  return {
    ...data,
    id: data.group_id,
    members_count: 1,
    progress: 0,
    updated_at: data.created_at,
  };
}

export async function fetchGroups() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data: owned, error: ownedError } = await supabase
    .from('groups')
    .select(`
      *,
      group_members(count)
    `)
    .eq('owner_id', user.id)
    .is('deleted_at', null)
    .is('archived_at', null);

  if (ownedError) throw ownedError;

  const { data: memberships, error: memberError } = await supabase
    .from('group_members')
    .select('group_id')
    .eq('user_id', user.id);

  if (memberError) throw memberError;

  const groupIds = memberships.map(m => m.group_id);

  let joined = [];

  if (groupIds.length > 0) {
    const { data: joinedGroups, error: joinedError } = await supabase
      .from('groups')
      .select(`
        *,
        group_members(count)
      `)
      .in('group_id', groupIds)
      .is('deleted_at', null)
      .is('archived_at', null);

    if (joinedError) throw joinedError;

    joined = joinedGroups;
  }

  const map = new Map();

  [...owned, ...joined].forEach(g => {
    map.set(g.group_id, g);
  });

  const allGroups = Array.from(map.values());
  const allGroupIds = allGroups.map(g => g.group_id);

  let lastMessages = new Map();

  if (allGroupIds.length > 0) {
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('group_id, text, created_at')
      .in('group_id', allGroupIds)
      .order('created_at', { ascending: false });

    if (messagesError) throw messagesError;

    const latestByGroup = new Map();

    messages.forEach(message => {
      if (!latestByGroup.has(message.group_id)) {
        latestByGroup.set(message.group_id, message);
      }
    });

    lastMessages = latestByGroup;
  }

  return allGroups.map(g => {
    const lastMessage = lastMessages.get(g.group_id);

    return {
      ...g,
      id: g.group_id,
      members_count: g.group_members?.[0]?.count || 0,
      progress: g.progress || 0,
      updated_at: g.updated_at || g.created_at,
      last_message: lastMessage?.text || null,
      last_message_at: lastMessage?.created_at || null
    };
  });
}

export async function fetchGroupById(groupId) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .eq('group_id', groupId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateGroup(groupId, updates) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .update({ ...updates, updated_at: new Date() })
    .eq('group_id', groupId)
    .eq('owner_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteGroup(groupId) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .select("*")
    .eq("group_id", groupId)
    .single();

  if (groupError) throw groupError;

  const { data: members, error: membersError } = await supabase
    .from("group_members")
    .select("user_id")
    .eq("group_id", groupId);

  if (membersError) throw membersError;

  const { error } = await supabase
    .from('groups')
    .update({
      deleted_at: new Date().toISOString()
    })
    .eq('group_id', groupId)
    .eq('owner_id', user.id);

  if (error) throw error;

  for (const member of members) {
    if (member.user_id === user.id) continue;

    try {
      await createNotification({
        user_id: member.user_id,
        group_id: groupId,
        type: "group_deleted",
        message: `El grupo "${group.name}" fue eliminado.`,
        created_by: user.id,
      });
    } catch (notifError) {
      console.warn("No se pudo enviar notificación de eliminación:", notifError);
    }
  }

  return true;
}

export async function fetchTrashedGroups() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .eq('owner_id', user.id)
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });

  if (error) throw error;

  return data.map(g => ({
    ...g,
    id: g.group_id,
    members_count: g.members_count || 0,
    progress: g.progress || 0,
  }));
}

export async function restoreGroup(groupId) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data: ownedGroups, error: countError } = await supabase
    .from("groups")
    .select("group_id")
    .eq("owner_id", user.id)
    .is("deleted_at", null);

  if (countError) throw countError;

  if ((ownedGroups?.length || 0) >= MAX_GROUPS_PER_USER) {
    throw new Error(
      `Ya tenés ${MAX_GROUPS_PER_USER} grupos activos. Eliminá alguno o pasate al Plan Premium para restaurar este grupo.`
    );
  }

  const { data, error } = await supabase
    .from('groups')
    .update({ deleted_at: null })
    .eq('group_id', groupId)
    .eq('owner_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteGroupPermanent(groupId) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }
  
  const { error } = await supabase
    .from('groups')
    .delete()
    .eq('group_id', groupId)
    .eq('owner_id', user.id);

  if (error) throw error;
  return true;
}

export async function archiveGroup(groupId) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .update({ archived_at: new Date().toISOString() })
    .eq('group_id', groupId)
    .eq('owner_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function unarchiveGroup(groupId) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .update({ archived_at: null })
    .eq('group_id', groupId)
    .eq('owner_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchArchivedGroups() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .eq('owner_id', user.id)
    .not('archived_at', 'is', null)
    .is('deleted_at', null)
    .order('archived_at', { ascending: false });

  if (error) throw error;

  return data.map(g => ({
    ...g,
    id: g.group_id,
    members_count: g.members_count || 0,
    progress: g.progress || 0,
  }));
}

export async function joinGroupByCode(code) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const cleanCode = (code || "").toUpperCase().trim();
  if (!cleanCode) {
    throw new Error("Ingresá un código de invitación");
  }

  const { data: group, error } = await supabase
    .from("groups")
    .select(`
      *,
      group_members(count)
    `)
    .eq("invitation_code", cleanCode)
    .is("deleted_at", null)
    .single();

  if (error || !group) {
    throw new Error("Código inválido");
  }

  const { data: existingMember } = await supabase
    .from("group_members")
    .select("user_id")
    .eq("group_id", group.group_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingMember) {
    throw new Error("Ya estás en este grupo");
  }

  const { data: membersRows, error: membersCountError } = await supabase
    .from("group_members")
    .select("user_id")
    .eq("group_id", group.group_id);

  if (membersCountError) throw membersCountError;

  const currentMembers = membersRows?.length || group.group_members?.[0]?.count || 0;

  if (currentMembers >= MAX_MEMBERS_PER_GROUP) {
    const limitErr = new Error(
      `Este grupo alcanzó el límite de ${MAX_MEMBERS_PER_GROUP} miembros en el plan gratuito. Para sumar más integrantes es necesario pasarse al Plan Premium.`
    );
    limitErr.code = "LIMIT_REACHED";
    throw limitErr;
  }

  let { data: profile } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    const fallbackUsername =
      user.user_metadata?.username ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Usuario";

    const { data: createdProfile } = await supabase
      .from("profiles")
      .upsert({ id: user.id, username: fallbackUsername }, { onConflict: "id" })
      .select("id, username")
      .maybeSingle();

    profile = createdProfile || { id: user.id, username: fallbackUsername };
  }

  const { error: joinError } = await supabase
    .from("group_members")
    .insert({
      group_id: group.group_id,
      user_id: user.id,
    });

  if (joinError?.code === "23505") {
    throw new Error("Ya estás en este grupo");
  }

  if (joinError) {
    if (joinError.message?.includes("LIMIT_REACHED")) {
      const limitErr = new Error(
        `Este grupo alcanzó el límite de ${MAX_MEMBERS_PER_GROUP} miembros en el plan gratuito. Para sumar más integrantes es necesario pasarse al Plan Premium.`
      );
      limitErr.code = "LIMIT_REACHED";
      throw limitErr;
    }
    throw joinError;
  }

  try {
    if (group.owner_id !== user.id) {
      await createNotification({
        user_id: group.owner_id,
        group_id: group.group_id,
        type: "member_joined",
        message: `${profile?.username || "Usuario"} se ha unido al grupo "${group.name}"`,
        created_by: user.id,
      });
    }
  } catch (notifError) {
    console.warn("No se pudo crear la notificación al unirse:", notifError);
  }

  const normalizedGroup = {
    ...group,
    id: group.group_id,
    members_count: currentMembers + 1,
    progress: group.progress || 0,
    updated_at: group.updated_at || group.created_at,
  };

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("group-joined", { detail: normalizedGroup })
    );
  }

  return normalizedGroup;
}

export async function fetchOwnedGroups() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .eq('owner_id', user.id)
    .is('deleted_at', null)
    .is('archived_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data.map(g => ({
    ...g,
    id: g.group_id,
    members_count: g.members_count || 0,
    progress: g.progress || 0,
    updated_at: g.updated_at || g.created_at,
  }));
}

export async function leaveGroup(groupId) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .select("group_id, name, owner_id")
    .eq("group_id", groupId)
    .single();

  if (groupError) throw groupError;

  if (group.owner_id === user.id) {
    throw new Error("Sos el creador de este grupo. Si querés salir, podés eliminarlo desde las opciones del proyecto.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single();

  const { error } = await supabase
    .from("group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", user.id);

  if (error) throw error;

  try {
    await createNotification({
      user_id: group.owner_id,
      group_id: groupId,
      type: "member_left",
      message: `${profile?.username || "Un usuario"} abandonó el grupo "${group.name}"`,
      created_by: user.id,
    });
  } catch (notifError) {
    console.warn("No se pudo enviar la notificación de abandono:", notifError);
  }

  return true;
}