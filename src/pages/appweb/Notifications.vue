<template>
  <div class="flex min-h-screen">
    <NavMobile />

    <main class="flex-1 p-4 md:p-6 pt-20 pb-24 md:pt-6 md:pb-6">
      <h1 class="font-['Outfit'] font-bold text-3xl mb-4">
        Notificaciones
      </h1>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <Loader />
      </div>

      <div v-else-if="notifications.length === 0" class="flex flex-col items-center justify-center py-16 text-center select-none">
        <svg
          class="w-36 h-36 mb-3 select-none"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
          <path d="M100 42 C95.5817 42 92 45.5817 92 50 H108 C108 45.5817 104.418 42 100 42 Z" fill="#6B7280" />
          <path d="M100 50 C78 50 72 68 72 96 L66 118 C66 120 68 122 70 122 H130 C132 122 134 120 134 118 L128 96 C128 68 122 50 100 50 Z" fill="#9CA3AF" />
          <rect x="62" y="118" width="76" height="7" rx="3.5" fill="#6B7280" />
          <path d="M88 125 C88 131.627 93.3726 137 100 137 C106.627 137 112 131.627 112 125 H88 Z" fill="#6B7280" />
          <circle cx="138" cy="62" r="9" fill="#D1D5DB" />
          <circle cx="62" cy="72" r="4" fill="#D1D5DB" />
          <circle cx="148" cy="108" r="3.5" fill="#E5E7EB" />
        </svg>

        <p class="text-gray-400 text-sm italic">
          Todavía no hay notificaciones disponibles.
        </p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="notification in notifications"
          :key="notification.notification_id"
          class="rounded-xl p-4 border border-gray-100 flex justify-between items-start gap-3"
          style="background-color: #F9FAFE;"
        >
          <div class="flex items-start gap-3 min-w-0">
            <div
              class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              :class="getTypeBadge(notification.type).bg"
            >
              <i :class="[getTypeBadge(notification.type).icon, getTypeBadge(notification.type).text, 'text-sm']"></i>
            </div>

            <div class="min-w-0">
              <p class="text-gray-800 text-sm sm:text-base leading-snug">
                {{ notification.message }}
              </p>

              <p class="text-xs text-gray-400 mt-1">
                {{ formatDate(notification.created_at) }}
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="removeNotification(notification.notification_id)"
            aria-label="Eliminar notificación"
            class="text-gray-400 hover:text-red-500 transition shrink-0 px-1"
          >
            ✕
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import NavMobile from "../../components/mobile/NavMobile.vue";
import Loader from "../../components/Loader.vue";
import { supabase } from "../../services/supabase";
import {
  fetchNotifications,
  deleteNotification,
  markNotificationsAsSeen
} from "../../services/notification";

const notifications = ref([]);
const loading = ref(true);
let notiChannel = null;

function getTypeBadge(type) {
  switch (type) {
    case "member_joined":
      return { icon: "fa-solid fa-user-plus", bg: "bg-emerald-100", text: "text-emerald-600" };
    case "member_left":
      return { icon: "fa-solid fa-user-minus", bg: "bg-gray-200", text: "text-gray-600" };
    case "member_kicked":
      return { icon: "fa-solid fa-user-xmark", bg: "bg-red-100", text: "text-red-600" };
    case "group_deleted":
      return { icon: "fa-solid fa-trash-can", bg: "bg-red-100", text: "text-red-600" };
    case "document_created":
      return { icon: "fa-solid fa-file-circle-plus", bg: "bg-sky-100", text: "text-sky-600" };
    case "document_updated":
      return { icon: "fa-solid fa-pen-to-square", bg: "bg-amber-100", text: "text-amber-600" };
    case "task_created":
      return { icon: "fa-solid fa-list-check", bg: "bg-emerald-100", text: "text-emerald-600" };
    case "file_uploaded":
      return { icon: "fa-solid fa-paperclip", bg: "bg-purple-100", text: "text-purple-600" };
    case "link_added":
      return { icon: "fa-solid fa-link", bg: "bg-orange-100", text: "text-[#E3562B]" };
    default:
      return { icon: "fa-regular fa-bell", bg: "bg-gray-200", text: "text-gray-600" };
  }
}

function formatDate(date) {
  return new Date(date).toLocaleString();
}

async function removeNotification(id) {
  try {
    await deleteNotification(id);

    notifications.value = notifications.value.filter(
      n => n.notification_id !== id
    );
  } catch (error) {
    console.error(error);
  }
}

onMounted(async () => {
  try {
    const [{ data: { user } }, loaded] = await Promise.all([
      supabase.auth.getUser(),
      fetchNotifications()
    ]);

    notifications.value = loaded || [];

    if (user?.id) {
      const latestCreatedAt = notifications.value[0]?.created_at || null;
      markNotificationsAsSeen(user.id, latestCreatedAt);

      notiChannel = supabase
        .channel(`notifications-view-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`
          },
          payload => {
            const incoming = payload?.new;
            if (!incoming) return;
            const exists = notifications.value.some(
              n => n.notification_id === incoming.notification_id
            );
            if (!exists) {
              notifications.value.unshift(incoming);
              markNotificationsAsSeen(user.id, incoming.created_at);
            }
          }
        )
        .subscribe();
    }
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
});

onUnmounted(async () => {
  if (notiChannel) {
    await supabase.removeChannel(notiChannel);
    notiChannel = null;
  }
});
</script>