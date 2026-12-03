<template>
  <div class="grid grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">

    <router-link
      :to="`/pomodorocomponent/${groupId}`"
      class="w-full lg:w-auto h-10 justify-center text-center px-4 sm:px-5 rounded-lg font-semibold text-sm text-gray-800 bg-gray-200 hover:bg-gray-300 transition flex items-center gap-2"
    >
      <span>Pomodoro</span>
    </router-link>

    <router-link
      :to="`/flashcard/${groupId}`"
      class="w-full lg:w-auto h-10 justify-center text-center px-4 sm:px-5 rounded-lg font-semibold text-sm text-gray-800 bg-gray-200 hover:bg-gray-300 transition flex items-center gap-2"
    >
      <span>Flashcard</span>
    </router-link>

    <button
      type="button"
      @click="$emit('premium-feature', 'Seguimiento')"
      class="w-full lg:w-auto h-10 justify-center text-center px-4 sm:px-5 rounded-lg font-semibold text-sm text-gray-800 bg-gray-200 hover:bg-gray-300 transition flex items-center gap-2"
    >
      <span>Seguimiento</span>
      <i class="fa-solid fa-crown text-[11px] text-[#E3562B]"></i>
    </button>

    <button
      type="button"
      @click="$emit('premium-feature', 'Kanban')"
      class="w-full lg:w-auto h-10 justify-center text-center px-4 sm:px-5 rounded-lg font-semibold text-sm text-gray-800 bg-gray-200 hover:bg-gray-300 transition flex items-center gap-2"
    >
      <span>Kanban</span>
      <i class="fa-solid fa-crown text-[11px] text-[#E3562B]"></i>
    </button>

    <div ref="moreMenu" class="relative col-span-2 lg:col-span-1 w-full lg:w-auto">
      <button
        type="button"
        @click="showMore = !showMore"
        class="w-full lg:w-auto h-10 justify-center px-4 sm:px-5 rounded-lg font-semibold text-sm text-gray-800 bg-gray-200 hover:bg-gray-300 transition flex items-center gap-2"
      >
        <span>Más</span>
        <i
          class="fa-solid fa-chevron-down text-xs transition-transform duration-200"
          :class="{ 'rotate-180': showMore }"
        ></i>
      </button>

      <div
        v-if="showMore"
        class="absolute right-0 mt-2 w-48 bg-white border border-[#e8e2d9] rounded-xl shadow-lg overflow-hidden z-50"
      >
        <div class="p-1.5">
          <button
            type="button"
            @click="$emit('invite'); showMore = false"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#4d4741] hover:bg-[#f7f4ee] transition-colors duration-200"
          >
            Invitar
          </button>

          <button
            v-if="!isOwner"
            type="button"
            @click="openLeaveModal"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-500 hover:bg-red-50 transition-colors duration-200"
          >
            Abandonar
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showLeaveModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
        @click.self="closeLeaveModal"
      >
        <div class="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
          <h3 class="font-['Outfit'] font-semibold text-xl text-gray-900 mb-2">
            Abandonar grupo
          </h3>
          <p class="text-sm text-gray-600 mb-4">
            ¿Estás seguro de que querés abandonar este grupo? Vas a dejar de ver sus tareas, recordatorios y mensajes.
          </p>

          <p v-if="leaveError" class="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">
            {{ leaveError }}
          </p>

          <div class="flex justify-end gap-3 mt-6">
            <button
              type="button"
              :disabled="leaving"
              @click="closeLeaveModal"
              class="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              :disabled="leaving"
              @click="confirmLeaveGroup"
              class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {{ leaving ? "Abandonando..." : "Abandonar" }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { supabase } from "../../services/supabase.js";
import { fetchGroupById, leaveGroup } from "../../services/groups.js";

const props = defineProps({
  groupId: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["invite", "leave", "premium-feature"]);
const router = useRouter();

const showMore = ref(false);
const moreMenu = ref(null);
const showLeaveModal = ref(false);
const leaving = ref(false);
const leaveError = ref("");
const isOwner = ref(false);

async function checkOwnership() {
  try {
    const [{ data: { user } }, group] = await Promise.all([
      supabase.auth.getUser(),
      fetchGroupById(props.groupId),
    ]);
    if (user && group) {
      isOwner.value = group.owner_id === user.id;
    }
  } catch (err) {
    console.error("Error verificando permisos del grupo:", err);
  }
}

function openLeaveModal() {
  showMore.value = false;
  leaveError.value = "";
  showLeaveModal.value = true;
}

function closeLeaveModal() {
  if (leaving.value) return;
  showLeaveModal.value = false;
  leaveError.value = "";
}

async function confirmLeaveGroup() {
  if (leaving.value) return;
  leaving.value = true;
  leaveError.value = "";

  try {
    await leaveGroup(props.groupId);
    showLeaveModal.value = false;
    window.dispatchEvent(new CustomEvent("group-left", { detail: props.groupId }));
    emit("leave", props.groupId);
    await router.push("/home");
  } catch (err) {
    console.error("Error al abandonar el grupo:", err);
    leaveError.value = err?.message || "No se pudo abandonar el grupo. Intentá nuevamente.";
  } finally {
    leaving.value = false;
  }
}

function handleClickOutside(event) {
  if (moreMenu.value && !moreMenu.value.contains(event.target)) {
    showMore.value = false;
  }
}

onMounted(() => {
  checkOwnership();
  document.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>