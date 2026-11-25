
import { supabase } from "./supabase.js";

export async function getGroupLinks(folderId) {
    const { data, error } = await supabase
        .from("group_links")
        .select("*")
        .eq("folder_id", folderId)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data.map(link => ({
        ...link,
        type: "link"
    }));
}

export async function createGroupLink(groupId, folderId, link) {
    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Usuario no autenticado");

    const { data, error } = await supabase
        .from("group_links")
        .insert({
        group_id: groupId,
        folder_id: folderId,
        name: link.name,
        url: link.url,
        created_by: user.id
        })
        .select()
        .single();

    if (error) throw error;

    return {
        ...data,
        type: "link"
    };
}

export async function updateGroupLink(linkId, updatedLink) {
    const { data, error } = await supabase
        .from('group_links')
        .update({
            name: updatedLink.name,
            url: updatedLink.url
        })
        .eq('id', linkId)
        .select()
        .single()

    if (error) throw error

    return {
        ...data,
        type: 'link'
    }
}

export async function deleteGroupLink(linkId) {
    const { error } = await supabase
        .from("group_links")
        .delete()
        .eq("id", linkId);

    if (error) throw error;
}