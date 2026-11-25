<template>
  <div class="relative min-h-screen bg-white">
    <Navbar class="absolute top-0 left-0 w-full z-50" />

    <section class="min-h-screen grid grid-cols-1 md:grid-cols-2 pt-16 md:pt-0">
      
      <aside
        class="flex items-center justify-center w-full h-64 md:h-screen animate-slide-right order-1 md:order-none"
        aria-hidden="true"
      >
        <div
          class="login-img w-full h-full flex items-center justify-center shadow-lg rounded-b-3xl md:rounded-b-none md:rounded-r-[3rem] overflow-hidden"
        >
        </div>
      </aside>

      <main class="flex items-center justify-center p-6 md:p-16 bg-white order-2 md:order-none">
        <div class="w-full max-w-md">

          <!-- MODO 1: INICIO DE SESIÓN -->
          <template v-if="viewMode === 'login'">
            <header class="mb-6 animate-fade-up-1">
              <h1 class="font-['Outfit'] text-2xl md:text-3xl font-semibold text-[#140E0C]">
                Inicia sesión
              </h1>
              <p class="text-sm text-gray-500 mt-2">
                Iniciá sesión para empezar a colaborar con tu equipo.
              </p>
            </header>

            <form 
              action="#"
              @submit.prevent="handleSubmit"
              class="space-y-4 animate-fade-up-2" 
              aria-label="formulario de inicio de sesión"
            >
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="ejemplo@gmail.com"
                  class="mt-1 block w-full rounded-lg border border-gray-200 bg-white text-gray-900 shadow-sm p-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                  v-model="user.email"
                  @input="errors.email = ''; errors.general = ''"
                />
                <p v-if="errors.email" class="text-red-600 text-sm mt-1">{{ errors.email }}</p>
              </div>

              <div>
                <div class="flex items-center justify-between">
                  <label for="password" class="block text-sm font-medium text-gray-700">Contraseña</label>
                </div>

                <div class="relative mt-1">
                  <input
                    id="password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Mín. 6 caracteres"
                    class="block w-full rounded-lg border border-gray-200 bg-white text-gray-900 shadow-sm p-3 pr-10 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                    v-model="user.password"
                    @input="errors.password = ''; errors.general = ''"
                  />
                  <button 
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition focus:outline-none"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
                  </button>
                </div>
                <p v-if="errors.password" class="text-red-600 text-sm mt-1">{{ errors.password }}</p>
              </div>

              <div v-if="errors.general" class="p-3 rounded-lg bg-red-50 border border-red-200">
                <p class="text-red-600 text-sm text-center font-medium">
                  {{ errors.general }}
                </p>
              </div>

              <div class="pt-2">
                <button
                  type="submit"
                  :disabled="loading"
                  class="w-full inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-semibold transition disabled:opacity-50"
                >
                  <span v-if="!loading">Iniciar sesión</span>
                  <span v-else>Ingresando...</span>
                </button>
              </div>
            </form>

            <div class="mt-6 space-y-2 text-sm text-center text-gray-600 animate-fade-up-3">
              <p>
                ¿Olvidaste tu usuario o contraseña?
                <button
                  type="button"
                  @click="switchMode('recover')"
                  class="text-[#E3562B] font-semibold underline ml-1 hover:text-[#cf4922] transition"
                >
                  Recuperar cuenta
                </button>
              </p>

              <p>
                ¿No tenés una cuenta?
                <router-link to="/register" class="text-sky-600 font-medium underline ml-1 hover:text-sky-700 transition">
                  Registrarse
                </router-link>
              </p>
            </div>
          </template>

          <!-- MODO 2: RECUPERAR CUENTA (POR EMAIL O NOMBRE DE USUARIO) -->
          <template v-else-if="viewMode === 'recover'">
            <header class="mb-6">
              <button
                type="button"
                @click="switchMode('login')"
                class="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-[#140E0C] mb-4 transition"
              >
                <i class="fa-solid fa-arrow-left"></i>
                Volver a iniciar sesión
              </button>

              <h1 class="font-['Outfit'] text-2xl md:text-3xl font-semibold text-[#140E0C]">
                Recuperar cuenta
              </h1>
              <p class="text-sm text-gray-500 mt-2">
                Ingresá tu <strong>correo electrónico</strong> o <strong>nombre de usuario</strong> y te enviaremos un enlace para restablecer tu contraseña.
              </p>
            </header>

            <form @submit.prevent="handleRecover" class="space-y-4">
              <div>
                <label for="recover-identifier" class="block text-sm font-medium text-gray-700">
                  Correo electrónico o nombre de usuario
                </label>
                <input
                  id="recover-identifier"
                  type="text"
                  placeholder="ejemplo@gmail.com o tu_usuario"
                  v-model="recoverIdentifier"
                  @input="recoverError = ''; recoverSuccess = ''"
                  class="mt-1 block w-full rounded-lg border border-gray-200 bg-white text-gray-900 shadow-sm p-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E3562B] focus:border-[#E3562B] transition"
                />
              </div>

              <div v-if="recoverError" class="p-3 rounded-lg bg-red-50 border border-red-200">
                <p class="text-red-600 text-sm font-medium">
                  {{ recoverError }}
                </p>
              </div>

              <div v-if="recoverSuccess" class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm space-y-1">
                <p class="font-semibold flex items-center gap-2">
                  <i class="fa-solid fa-circle-check text-emerald-600"></i>
                  Enlace de recuperación enviado
                </p>
                <p class="text-xs leading-relaxed">
                  {{ recoverSuccess }}
                </p>
              </div>

              <div class="pt-2">
                <button
                  type="submit"
                  :disabled="recoverLoading"
                  class="w-full inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-[#E3562B] hover:bg-[#cf4922] text-white font-semibold transition disabled:opacity-50"
                >
                  <span v-if="!recoverLoading">Enviar enlace de recuperación</span>
                  <span v-else>Enviando enlace...</span>
                </button>
              </div>
            </form>
          </template>

          <!-- MODO 3: RESTABLECER NUEVA CONTRASEÑA (AL ABRIR EL ENLACE DEL EMAIL) -->
          <template v-else-if="viewMode === 'reset'">
            <header class="mb-6">
              <h1 class="font-['Outfit'] text-2xl md:text-3xl font-semibold text-[#140E0C]">
                Nueva contraseña
              </h1>
              <p class="text-sm text-gray-500 mt-2">
                Creá una nueva contraseña segura de al menos 6 caracteres para recuperar el acceso a tu cuenta.
              </p>
            </header>

            <form @submit.prevent="handleResetPassword" class="space-y-4">
              <div>
                <label for="new-password" class="block text-sm font-medium text-gray-700">
                  Nueva contraseña
                </label>
                <div class="relative mt-1">
                  <input
                    id="new-password"
                    :type="showNewPassword ? 'text' : 'password'"
                    placeholder="Mín. 6 caracteres"
                    v-model="resetForm.password"
                    @input="resetError = ''"
                    class="block w-full rounded-lg border border-gray-200 bg-white text-gray-900 shadow-sm p-3 pr-10 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E3562B] focus:border-[#E3562B] transition"
                  />
                  <button
                    type="button"
                    @click="showNewPassword = !showNewPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  >
                    <i :class="showNewPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
                  </button>
                </div>
              </div>

              <div>
                <label for="confirm-password" class="block text-sm font-medium text-gray-700">
                  Confirmar contraseña
                </label>
                <input
                  id="confirm-password"
                  :type="showNewPassword ? 'text' : 'password'"
                  placeholder="Repetí tu nueva contraseña"
                  v-model="resetForm.confirmPassword"
                  @input="resetError = ''"
                  class="mt-1 block w-full rounded-lg border border-gray-200 bg-white text-gray-900 shadow-sm p-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E3562B] focus:border-[#E3562B] transition"
                />
              </div>

              <div v-if="resetError" class="p-3 rounded-lg bg-red-50 border border-red-200">
                <p class="text-red-600 text-sm font-medium">
                  {{ resetError }}
                </p>
              </div>

              <div v-if="resetSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <p class="text-emerald-700 text-sm font-medium">
                  {{ resetSuccess }}
                </p>
              </div>

              <div class="pt-2">
                <button
                  type="submit"
                  :disabled="resetLoading"
                  class="w-full inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-[#E3562B] hover:bg-[#cf4922] text-white font-semibold transition disabled:opacity-50"
                >
                  <span v-if="!resetLoading">Guardar nueva contraseña</span>
                  <span v-else>Guardando...</span>
                </button>
              </div>
            </form>
          </template>
          
        </div>
      </main>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import {
  login,
  recoverAccountByIdentifier,
  updateUserPassword,
} from "../services/auth";
import { supabase } from "../services/supabase";
import Navbar from "../components/landing/Navbar.vue";

const router = useRouter();
const viewMode = ref<"login" | "recover" | "reset">("login");

// Estado Login
const loading = ref(false);
const showPassword = ref(false);

const user = ref({
  email: "",
  password: "",
});

const errors = ref({
  email: "",
  password: "",
  general: "",
});

// Estado Recuperar cuenta
const recoverIdentifier = ref("");
const recoverLoading = ref(false);
const recoverError = ref("");
const recoverSuccess = ref("");

// Estado Nueva contraseña
const resetForm = ref({
  password: "",
  confirmPassword: "",
});
const showNewPassword = ref(false);
const resetLoading = ref(false);
const resetError = ref("");
const resetSuccess = ref("");

let authSubscription: { unsubscribe: () => void } | null = null;

function switchMode(mode: "login" | "recover" | "reset") {
  viewMode.value = mode;
  errors.value = { email: "", password: "", general: "" };
  recoverError.value = "";
  recoverSuccess.value = "";
  resetError.value = "";
  resetSuccess.value = "";

  if (mode === "recover" && user.value.email) {
    recoverIdentifier.value = user.value.email;
  }
}

function validate() {
  errors.value = { email: "", password: "", general: "" };
  let valid = true;

  if (!user.value.email) {
    errors.value.email = "El email es obligatorio.";
    valid = false;
  } else if (!user.value.email.includes("@")) {
    errors.value.email = "Ingresá un email válido.";
    valid = false;
  }

  if (!user.value.password) {
    errors.value.password = "La contraseña es obligatoria.";
    valid = false;
  } else if (user.value.password.length < 6) {
    errors.value.password = "La contraseña debe tener al menos 6 caracteres.";
    valid = false;
  }

  return valid;
}

async function handleSubmit() {
  errors.value.general = "";
  if (!validate()) return;

  loading.value = true;

  try {
    const res = await login(user.value.email.trim(), user.value.password);

    if (res?.error) {
      const msg = res.error.message || "";
      if (msg.includes("Email not confirmed")) {
        errors.value.general = "Tu email aún no ha sido confirmado. Revisa tu casilla de correo.";
      } else {
        errors.value.general = "Email o contraseña incorrecta.";
      }
      return;
    }

    router.push("/home");
  } catch (err: any) {
    console.error("Error al iniciar sesión:", err);
    const msg = (err?.message || err?.error_description || "").toLowerCase();

    if (msg.includes("email not confirmed")) {
      errors.value.general = "Debes confirmar tu correo electrónico antes de ingresar.";
    } else if (msg.includes("invalid") || msg.includes("credentials")) {
      errors.value.general = "Email o contraseña incorrecta.";
    } else {
      errors.value.general = "Ocurrió un error al iniciar sesión. Intentá nuevamente.";
    }
  } finally {
    loading.value = false;
  }
}

async function handleRecover() {
  recoverError.value = "";
  recoverSuccess.value = "";

  if (!recoverIdentifier.value.trim()) {
    recoverError.value = "Ingresá tu correo electrónico o nombre de usuario.";
    return;
  }

  recoverLoading.value = true;

  try {
    const { maskedEmail } = await recoverAccountByIdentifier(recoverIdentifier.value);
    recoverSuccess.value = `Enviamos un enlace de restablecimiento a ${maskedEmail}. Revisá tu bandeja de entrada o correo no deseado.`;
  } catch (err: any) {
    recoverError.value = err?.message || "No se pudo procesar la solicitud de recuperación.";
  } finally {
    recoverLoading.value = false;
  }
}

async function handleResetPassword() {
  resetError.value = "";
  resetSuccess.value = "";

  if (!resetForm.value.password || resetForm.value.password.length < 6) {
    resetError.value = "La nueva contraseña debe tener al menos 6 caracteres.";
    return;
  }

  if (resetForm.value.password !== resetForm.value.confirmPassword) {
    resetError.value = "Las contraseñas no coinciden.";
    return;
  }

  resetLoading.value = true;

  try {
    await updateUserPassword(resetForm.value.password);
    resetSuccess.value = "Contraseña actualizada correctamente. Redirigiendo al inicio...";
    setTimeout(() => {
      router.push("/home");
    }, 1500);
  } catch (err: any) {
    resetError.value = err?.message || "No se pudo actualizar la contraseña.";
  } finally {
    resetLoading.value = false;
  }
}

onMounted(() => {
  if (typeof window !== "undefined" && window.location.hash.includes("type=recovery")) {
    viewMode.value = "reset";
  }

  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
      viewMode.value = "reset";
    }
  });

  authSubscription = data.subscription;
});

onUnmounted(() => {
  authSubscription?.unsubscribe();
});
</script>

<style>
.login-img {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

@keyframes slideRight {
  0% { opacity: 0; transform: translateX(-60px); }
  100% { opacity: 1; transform: translateX(0); }
}

@keyframes fadeUp {
  0% { opacity: 0; transform: translateY(30px); }
  100% { opacity: 1; transform: translateY(0); }
}

.animate-slide-right { animation: slideRight 0.8s cubic-bezier(0.25, 0.8, 0.25, 1) forwards; }
.animate-fade-up-1 { opacity: 0; animation: fadeUp 0.7s cubic-bezier(0.25, 0.8, 0.25, 1) forwards; animation-delay: 0.2s; }
.animate-fade-up-2 { opacity: 0; animation: fadeUp 0.7s cubic-bezier(0.25, 0.8, 0.25, 1) forwards; animation-delay: 0.4s; }
.animate-fade-up-3 { opacity: 0; animation: fadeUp 0.7s cubic-bezier(0.25, 0.8, 0.25, 1) forwards; animation-delay: 0.55s; }
</style>