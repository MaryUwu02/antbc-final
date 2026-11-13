<template>
  <div>
    <h3 class="font-['Outfit'] font-medium text-xl text-gray-900 dark:text-white mb-4">Mis grupos</h3>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader />
    </div>

    <div v-else-if="groups.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
      <svg
        class="w-40 h-40 mb-3 select-none"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="100" cy="100" r="75" fill="#F3F4F6" class="dark:fill-gray-800" />
        <circle cx="100" cy="72" r="20" fill="#9CA3AF" />
        <path
          d="M64 135 C64 112, 80 102, 100 102 C120 102, 136 112, 136 135 C136 140, 132 144, 126 144 L74 144 C68 144, 64 140, 64 135 Z"
          fill="#9CA3AF"
        />
        <circle cx="62" cy="82" r="15" fill="#D1D5DB" />
        <path
          d="M34 135 C34 117, 47 109, 62 109 C71 109, 79 114, 84 123 C78 128, 73 134, 71 142 L42 142 C37 142, 34 139, 34 135 Z"
          fill="#D1D5DB"
        />
        <circle cx="138" cy="82" r="15" fill="#D1D5DB" />
        <path
          d="M166 135 C166 117, 153 109, 138 109 C129 109, 121 114, 116 123 C122 128, 127 134, 129 142 L158 142 C163 142, 166 139, 166 135 Z"
          fill="#D1D5DB"
        />
        <circle cx="100" cy="36" r="4" fill="#9CA3AF" />
        <circle cx="48" cy="52" r="3" fill="#D1D5DB" />
        <circle cx="152" cy="52" r="3" fill="#D1D5DB" />
        <path d="M82 45 L90 41" stroke="#D1D5DB" stroke-width="2" stroke-linecap="round" />
        <path d="M118 45 L110 41" stroke="#D1D5DB" stroke-width="2" stroke-linecap="round" />
      </svg>

      <p class="text-gray-400 dark:text-gray-500 text-sm italic">
        Todavía no creaste grupos.
      </p>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
      <div
        v-for="group in filteredGroups"
        :key="group.id || group.group_id"
        class="bg-white dark:bg-gray-800 rounded-2xl shadow p-5 flex flex-col gap-3 border border-gray-100 dark:border-gray-700 relative transition-colors"
      >
        <div class="flex justify-between items-start">
          <h4 class="font-['Outfit'] font-medium text-lg text-gray-900 dark:text-white">
            {{ group.name }}
          </h4>

          <div class="relative" ref="menuWrapper">
            <i
              class="fa-solid fa-ellipsis-vertical text-gray-400 cursor-pointer p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
              @click.stop="toggleMenu(group.id || group.group_id)"
            ></i>

            <transition name="fade-scale">
              <div
                v-if="openMenuId === (group.id || group.group_id)"
                class="absolute right-0 mt-2 w-44 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-lg z-50 overflow-hidden"
              >
                <ul class="py-1 text-sm text-gray-700 dark:text-gray-200">
                  <template v-if="isGroupOwner(group)">
                    <li>
                      <button
                        class="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                        @click="editGroup(group)"
                      >
                        Editar proyecto
                      </button>
                    </li>

                    <li>
                      <button
                        class="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                        @click="archiveGroup(group)"
                      >
                        Archivar proyecto
                      </button>
                    </li>

                    <li>
                      <button
                        class="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        @click="openDeleteModal(group)"
                      >
                        Eliminar proyecto
                      </button>
                    </li>
                  </template>

                  <li v-else>
                    <button
                      class="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      @click="openLeaveModal(group)"
                    >
                      Abandonar grupo
                    </button>
                  </li>
                </ul>
              </div>
            </transition>
          </div>
        </div>

        <div class="text-sm text-gray-500 dark:text-gray-400">
          <p>Creación: {{ formatDate(group.created_at) }}</p>
          <p>Miembros: {{ group.members_count || 0 }}</p>
        </div>

        <div>
          <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Progreso</span>
            <span>{{ group.progress || 0 }}%</span>
          </div>
          <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              class="h-2 rounded-full bg-sky-600"
              :style="{ width: (group.progress || 0) + '%' }"
            ></div>
          </div>
        </div>

        <router-link
          :to="`/group/${group.id}`"
          class="mt-3 text-sm font-semibold text-sky-600 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 transition text-center block"
        >
          Ver grupo
        </router-link>
      </div>
    </div>

    <DeleteModal
      v-if="showDeleteModal"
      :loading="Boolean(actionLoading[deleteTargetId])"
      @close="closeDeleteModal"
      @confirm="confirmDelete"
    >
      ¿Estás seguro de que querés eliminar el grupo
      <span class="font-medium text-gray-800 dark:text-white">
        "{{ deleteTarget?.name }}"
      </span>?
      Podés restaurarlo cuando quieras en la pestaña
      <span class="font-medium text-gray-800 dark:text-white">papelera.</span>
    </DeleteModal>

    <DeleteModal
      v-if="showLeaveModal"
      title="Abandonar grupo"
      :loading="Boolean(actionLoading[leaveTargetId])"
      @close="closeLeaveModal"
      @confirm="confirmLeave"
    >
      ¿Estás seguro de que querés abandonar el grupo
      <span class="font-medium text-gray-800 dark:text-white">
        "{{ leaveTarget?.name }}"
      </span>?
      Vas a dejar de tener acceso a sus mensajes y tareas.
    </DeleteModal>

    <EditGroupModal
      v-if="showEditModal"
      :group-id="editGroupId"
      @close="closeEditModal"
      @updated="onGroupUpdated"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import Loader from "../Loader.vue";
import DeleteModal from "../DeleteModal.vue";
import EditGroupModal from "../EditGroupModal.vue";
import { supabase } from "../../services/supabase.js";
import {
  fetchGroups,
  deleteGroup as deleteGroupService,
  archiveGroup as archiveGroupService,
  leaveGroup as leaveGroupService,
} from "../../services/groups.js";

const props = defineProps({
  search: {
    type: String,
    default: "",
  },
});

const groups = ref([]);
const currentUserId = ref(null);
const openMenuId = ref(null);
const showEditModal = ref(false);
const editGroupId = ref(null);
const showDeleteModal = ref(false);
const deleteTarget = ref(null);
const deleteTargetId = ref(null);
const showLeaveModal = ref(false);
const leaveTarget = ref(null);
const leaveTargetId = ref(null);
const actionLoading = ref({});
const loading = ref(true);
const menuWrapper = ref(null);
let membershipChannel = null;

const filteredGroups = computed(() => {
  const q = (props.search || "").toLowerCase().trim();

  if (q.length < 2) {
    return groups.value;
  }

  const slice = q.slice(0, 2);

  return groups.value.filter((g) =>
    (g.name || "").toLowerCase().startsWith(slice)
  );
});

function isGroupOwner(group) {
  if (!currentUserId.value) return true;
  return group.owner_id === currentUserId.value;
}

async function loadGroups(silent = false) {
  if (!silent) {
    loading.value = true;
  }

  try {
    const [{ data: { user } }, loaded] = await Promise.all([
      supabase.auth.getUser(),
      fetchGroups(),
    ]);

    currentUserId.value = user?.id || null;
    groups.value = Array.isArray(loaded) ? loaded : [];
  } catch (err) {
    console.error("Error cargando grupos:", err);
    if (!silent) {
      groups.value = [];
    }
  } finally {
    loading.value = false;
  }
}

function toggleMenu(id) {
  openMenuId.value = openMenuId.value === id ? null : id;
}

function closeMenu() {
  openMenuId.value = null;
}

function handleClickOutside(event) {
  const wrapper = menuWrapper.value;
  if (!wrapper) return;

  if (Array.isArray(wrapper)) {
    const clickedInside = wrapper.some((el) => el && el.contains(event.target));
    if (!clickedInside) closeMenu();
  } else {
    if (!wrapper.contains(event.target)) closeMenu();
  }
}

function formatDate(value) {
  try {
    return value ? new Date(value).toLocaleDateString() : "-";
  } catch {
    return String(value);
  }
}

function editGroup(group) {
  const id = group.id || group.group_id;
  if (!id) return;

  editGroupId.value = id;
  showEditModal.value = true;
  closeMenu();
}

async function archiveGroup(group) {
  const id = group.id || group.group_id;

  try {
    await archiveGroupService(id);
    groups.value = groups.value.filter((g) => (g.id || g.group_id) !== id);
  } catch (err) {
    console.error("Error archivando grupo:", err);
  } finally {
    closeMenu();
  }
}

function openDeleteModal(group) {
  deleteTarget.value = group;
  deleteTargetId.value = group.id || group.group_id;
  showDeleteModal.value = true;
  closeMenu();
}

function closeDeleteModal() {
  if (actionLoading.value[deleteTargetId.value]) return;

  showDeleteModal.value = false;
  deleteTarget.value = null;
  deleteTargetId.value = null;
}

async function confirmDelete() {
  const id = deleteTargetId.value;
  if (!id || actionLoading.value[id]) return;

  const target = deleteTarget.value;
  closeDeleteModal();
  actionLoading.value[id] = true;

  try {
    await deleteGroupService(target.id || target.group_id);
    groups.value = groups.value.filter((g) => (g.id || g.group_id) !== id);
  } catch (err) {
    console.error("Error eliminando grupo:", err);
  } finally {
    actionLoading.value[id] = false;
  }
}

function openLeaveModal(group) {
  leaveTarget.value = group;
  leaveTargetId.value = group.id || group.group_id;
  showLeaveModal.value = true;
  closeMenu();
}

function closeLeaveModal() {
  if (actionLoading.value[leaveTargetId.value]) return;

  showLeaveModal.value = false;
  leaveTarget.value = null;
  leaveTargetId.value = null;
}

async function confirmLeave() {
  const id = leaveTargetId.value;
  if (!id || actionLoading.value[id]) return;

  const target = leaveTarget.value;
  closeLeaveModal();
  actionLoading.value[id] = true;

  try {
    await leaveGroupService(target.id || target.group_id);
    groups.value = groups.value.filter((g) => (g.id || g.group_id) !== id);
  } catch (err) {
    console.error("Error abandonando grupo:", err);
  } finally {
    actionLoading.value[id] = false;
  }
}

function handleExternalGroupLeft(event) {
  const leftId = event.detail;
  if (!leftId) return;
  groups.value = groups.value.filter((g) => (g.id || g.group_id) !== leftId);
}

async function handleExternalGroupJoined(event) {
  const joinedGroup = event?.detail;
  if (joinedGroup && (joinedGroup.id || joinedGroup.group_id)) {
    const joinedId = joinedGroup.id || joinedGroup.group_id;
    const exists = groups.value.some((g) => (g.id || g.group_id) === joinedId);
    if (!exists) {
      groups.value.unshift({
        ...joinedGroup,
        id: joinedId,
        members_count: joinedGroup.members_count || 1,
        progress: joinedGroup.progress || 0,
      });
    }
  }
  await loadGroups(true);
}

function closeEditModal() {
  showEditModal.value = false;
  editGroupId.value = null;
}

async function onGroupUpdated() {
  await loadGroups();
  closeEditModal();
}

function handleKeydown(e) {
  if (e.key === "Escape") {
    if (showDeleteModal.value) {
      closeDeleteModal();
    } else if (showLeaveModal.value) {
      closeLeaveModal();
    } else if (showEditModal.value) {
      closeEditModal();
    } else {
      closeMenu();
    }
  }
}

onMounted(async () => {
  await loadGroups();
  document.addEventListener("click", handleClickOutside);
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("group-left", handleExternalGroupLeft);
  window.addEventListener("group-joined", handleExternalGroupJoined);

  if (currentUserId.value) {
    membershipChannel = supabase
      .channel(`user-memberships-${currentUserId.value}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "group_members",
          filter: `user_id=eq.${currentUserId.value}`,
        },
        () => {
          loadGroups(true);
        }
      )
      .subscribe();
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("group-left", handleExternalGroupLeft);
  window.removeEventListener("group-joined", handleExternalGroupJoined);

  if (membershipChannel) {
    supabase.removeChannel(membershipChannel);
    membershipChannel = null;
  }
});

defineExpose({ loadGroups });
</script>