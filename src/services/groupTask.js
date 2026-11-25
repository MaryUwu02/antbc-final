import { supabase } from './supabase'

export const getGroupTasks = async (folderId) => {
    const { data, error } = await supabase
        .from('group_tasks')
        .select('*')
        .eq('folder_id', folderId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return data.map(task => ({
        ...task,
        type: 'task',
        assignee: task.assignee_id
    }))
}

export const createGroupTask = async (groupId, folderId, task) => {
    const { data: { user }, error: userError } =
        await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('No hay un usuario autenticado')

    const { data, error } = await supabase
        .from('group_tasks')
        .insert({
        group_id: groupId,
        folder_id: folderId,
        name: task.name,
        description: task.description || null,
        assignee_id: task.assignee || null,
        created_by: user.id,
        status: task.status,
        due_date: task.due_date
        })
        .select()
        .single()

    if (error) throw error

    return {
        ...data,
        type: 'task',
        assignee: data.assignee_id
    }
}

export const updateGroupTask = async (taskId, updatedTask) => {
  const { data, error } = await supabase
    .from('group_tasks')
    .update({
      name: updatedTask.name,
      description: updatedTask.description,
      assignee_id: updatedTask.assignee_id || null,
      status: updatedTask.status,
      due_date: updatedTask.due_date
    })
    .eq('id', taskId)
    .select()
    .single()

  if (error) {
    console.error('Error al actualizar la tarea:', error)
    throw error
  }

  return {
    ...data,
    type: 'task'
  }
}