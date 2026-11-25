import { supabase } from './supabase'

let user = {
    id: null,
    email: null
}

let observers = []

fetchCurrentAuthUserData()

async function fetchCurrentAuthUserData() {
    const { data, error } = await supabase.auth.getUser()
    if (error || !data?.user) return

    user = {
        id: data.user.id,
        email: data.user.email
    }
    notifyAll()
}

function maskEmail(email) {
    const [local, domain] = email.split('@')
    if (!local || !domain) return email
    const visible = local.slice(0, 2)
    return `${visible}${'*'.repeat(Math.max(local.length - 2, 3))}@${domain}`
}

export async function register(email, password, username) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password
    });

    if (error) throw new Error(error.message);

    const authUser = data.user;

    const { error: profileError } = await supabase
        .from("profiles")
        .insert({
            id: authUser.id,
            username,
            avatar_url: null
        });

    if (profileError) {
        throw new Error(profileError.message);
    }

    user = {
        id: authUser.id,
        email: authUser.email
    };

    notifyAll();
}

export async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });
    if (error) throw new Error(error.message)

    user = {
        id: data.user.id,
        email: data.user.email
    }
    notifyAll()
}

export async function recoverAccountByIdentifier(identifier) {
    const cleanInput = (identifier || '').trim()
    if (!cleanInput) {
        throw new Error('Ingresá tu correo electrónico o nombre de usuario.')
    }

    let targetEmail = cleanInput

    if (!cleanInput.includes('@')) {
        const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
            'get_email_by_username',
            { p_username: cleanInput }
        )

        if (rpcError) {
            throw new Error('No se pudo verificar el nombre de usuario. Intentá con tu correo electrónico.')
        }

        if (!resolvedEmail) {
            throw new Error('No encontramos ninguna cuenta con ese nombre de usuario.')
        }

        targetEmail = resolvedEmail
    }

    const redirectTo = typeof window !== 'undefined'
        ? `${window.location.origin}/login`
        : undefined

    const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
        redirectTo
    })

    if (error) {
        throw new Error(error.message || 'No se pudo enviar el correo de recuperación.')
    }

    return {
        maskedEmail: maskEmail(targetEmail)
    }
}

export async function updateUserPassword(newPassword) {
    const { data, error } = await supabase.auth.updateUser({
        password: newPassword
    })

    if (error) {
        throw new Error(error.message || 'No se pudo actualizar la contraseña.')
    }

    if (data?.user) {
        user = {
            id: data.user.id,
            email: data.user.email
        }
        notifyAll()
    }

    return data
}

export async function logout() {
    await supabase.auth.signOut()
    user = {
        id: null,
        email: null
    }
    notifyAll()
}

export function subscribeToAuthStateChanges(callback) {
    observers.push(callback)
    notify(callback)
    return () => observers = observers.filter(obs => obs !== callback)
}

function notify(callback) {
    callback({ ...user })
}

function notifyAll() {
    observers.forEach(callback => notify(callback))
}