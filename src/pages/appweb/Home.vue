<template>
  <div class="flex min-h-screen">
    <NavMobile />

    <main class="flex-1 p-4 md:p-6 pt-20 pb-20 md:pt-6 md:pb-6">

      <template v-if="!selectedGroupId && !selectedMemberId && !showSeguimiento">

        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between gap-2 w-full">
            <div class="flex-1">
              <Search v-model="search" />
            </div>

            <CreateGroupBtn
              @create="showCreateGroupModal = true"
              @join="showJoinModal = true"
            />
          </div>

          <transition name="fade-slide">
            <Welcome v-if="showWelcomeMessage" />
          </transition>
        </div>

        <div class="mt-6">
          <Group
            :key="groupsKey"
            :search="search"
          />
        </div>

        <div class="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div>
            <Reminder
              :reminders="sortedReminders"
              @updated="handleUpdatedReminder"
              @deleted="handleDeletedReminder"
            />

            <div class="mt-6 flex gap-3">
              <button
                @click="openReminderModal()"
                class="btn-primary px-6 py-2 rounded-xl text-white font-semibold hover:bg-green-800 transition"
              >
                Nuevo recordatorio
              </button>

              <router-link
                to="/allreminders"
                class="btn-outline-primary px-6 py-2 rounded-xl bg-gray-100 text-gray-800 font-semibold transition"
              >
                Ver todo
              </router-link>
            </div>
          </div>

          <CalendarWidget
            :reminders="sortedReminders"
            @select-date="openReminderModal"
          />
        </div>

      </template>

      <NewGroupModal
        v-if="showCreateGroupModal"
        @close="showCreateGroupModal = false"
        @created="onGroupCreated"
      />

      <BaseModal
        v-if="showJoinModal"
        @close="showJoinModal = false"
      >
        <JoinGroupModal
          @close="showJoinModal = false"
          @joined="onGroupJoined"
          @created="onGroupJoined"
        />
      </BaseModal>

      <ReminderModal
        v-if="showReminderModal"
        :key="selectedDate"
        :defaultDate="selectedDate"
        @close="closeReminderModal"
        @created="onReminderCreated"
      />

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import { supabase } from "../../services/supabase";
import { getReminders } from "../../services/reminder.js";
import NavMobile from "../../components/mobile/NavMobile.vue";
import Search from "../../components/mobile/Search.vue";
import CreateGroupBtn from "../../components/mobile/CreateGroupBtn.vue";
import Welcome from "../../components/mobile/Welcome.vue";
import Group from "../../components/mobile/Group.vue";
import Reminder from "../../components/mobile/Reminder.vue";
import CalendarWidget from "../../components/mobile/CalendarWidget.vue";
import NewGroupModal from "../../components/NewGroupModal.vue";
import JoinGroupModal from "../../components/JoinGroupModal.vue";
import BaseModal from "../../components/BaseModal.vue";
import ReminderModal from "../../components/ReminderModal.vue";

const showCreateGroupModal = ref(false);
const showJoinModal = ref(false);
const search = ref("");
const reminders = ref([]);
const showReminderModal = ref(false);
const selectedDate = ref(null);
const groupsKey = ref(0);
const showWelcomeMessage = ref(false);

function parseReminderTimestamp(reminder) {
  const rawDate = reminder?.date || reminder?.due_date || reminder?.reminder_date || reminder?.fecha;
  if (!rawDate) return null;

  const rawTime = reminder?.time || reminder?.hour || reminder?.hora || "00:00";

  // Si viene como YYYY-MM-DD sin hora incluida, combinar con la hora para evitar desfases de zona horaria
  if (typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) {
    const [year, month, day] = rawDate.trim().split("-").map(Number);
    const [hours = 0, minutes = 0] = String(rawTime).split(":").map(Number);
    return new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();
  }

  const parsed = new Date(rawDate).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

const sortedReminders = computed(() => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  return [...reminders.value].sort((a, b) => {
    const timeA = parseReminderTimestamp(a);
    const timeB = parseReminderTimestamp(b);

    if (timeA === null && timeB === null) return 0;
    if (timeA === null) return 1;
    if (timeB === null) return -1;

    const isUpcomingA = timeA >= todayMs;
    const isUpcomingB = timeB >= todayMs;

    // Priorizar recordatorios de hoy y próximos por encima de los vencidos
    if (isUpcomingA && !isUpcomingB) return -1;
    if (!isUpcomingA && isUpcomingB) return 1;

    // Los próximos se ordenan del más cercano al más lejano
    if (isUpcomingA && isUpcomingB) {
      return timeA - timeB;
    }

    // Los vencidos se ordenan del más reciente al más antiguo
    return timeB - timeA;
  });
});

async function loadReminders() {
  try {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) return;

    reminders.value = await getReminders(user.id);
  } catch (error) {
    console.error("Error cargando recordatorios:", error);
  }
}

function openReminderModal(date = null) {
  selectedDate.value = date;
  showReminderModal.value = true;
}

function closeReminderModal() {
  showReminderModal.value = false;
  selectedDate.value = null;
}

function onReminderCreated(reminder) {
  reminders.value.unshift(reminder);
  closeReminderModal();
}

function handleUpdatedReminder(updatedReminder) {
  reminders.value = reminders.value.map(reminder => {
    if (reminder.id === updatedReminder.id) {
      return updatedReminder;
    }
    return reminder;
  });
}

function handleDeletedReminder(id) {
  reminders.value = reminders.value.filter(
    reminder => reminder.id !== id
  );
}

async function refreshGroups() {
  await nextTick();
  groupsKey.value++;
}

function onGroupCreated() {
  showCreateGroupModal.value = false;
  refreshGroups();
}

function onGroupJoined() {
  showJoinModal.value = false;
  refreshGroups();
}

onMounted(() => {
  const hasSeenWelcome = sessionStorage.getItem("hasSeenWelcome");

  if (!hasSeenWelcome) {
    showWelcomeMessage.value = true;

    sessionStorage.setItem("hasSeenWelcome", "true");

    setTimeout(() => {
      showWelcomeMessage.value = false;
    }, 30000);
  }

  window.addEventListener("group-joined", onGroupJoined);
  loadReminders();
});

onBeforeUnmount(() => {
  window.removeEventListener("group-joined", onGroupJoined);
});
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.5s ease, transform 0.5s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}
</style>