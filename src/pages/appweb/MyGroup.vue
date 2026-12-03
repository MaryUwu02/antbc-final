<template>
  <div class="flex min-h-screen w-full overflow-x-hidden">
    <NavMobile />

    <main class="flex-1 min-w-0 p-4 sm:p-6 pt-20 pb-24 md:pt-6 md:pb-6">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <WelcomeGroup class="shrink-0 min-w-0" />

        <div class="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 lg:max-w-3xl w-full min-w-0">
          <div class="w-full sm:flex-1 min-w-0">
            <Search v-model="searchQuery" />
          </div>

          <div class="grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <div ref="tagDropdownRef" class="relative w-full sm:w-auto min-w-0">
              <button
                type="button"
                @click="showTagDropdown = !showTagDropdown"
                class="w-full sm:w-auto h-10 justify-center px-4 sm:px-5 rounded-lg font-semibold text-sm transition flex items-center gap-2"
                :class="selectedTags.length > 0
                  ? 'bg-sky-100 text-sky-800 hover:bg-sky-200'
                  : 'text-gray-800 bg-gray-200 hover:bg-gray-300'"
              >
                <i class="fa-solid fa-tag text-xs shrink-0"></i>
                <span class="truncate">
                  {{ selectedTags.length === 0
                    ? 'Etiquetas'
                    : selectedTags.length === 1
                      ? selectedTags[0]
                      : `Etiquetas (${selectedTags.length})` }}
                </span>
                <i
                  class="fa-solid fa-chevron-down text-xs shrink-0 transition-transform duration-200"
                  :class="{ 'rotate-180': showTagDropdown }"
                ></i>
              </button>

              <transition name="fade-scale">
                <div
                  v-if="showTagDropdown"
                  class="absolute left-0 sm:left-auto sm:right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] bg-white border border-gray-100 rounded-xl shadow-lg z-50 p-2"
                >
                  <div
                    v-if="availableTags.length === 0"
                    class="py-4 px-3 text-center text-xs text-gray-400 italic"
                  >
                    No hay etiquetas disponibles.
                  </div>

                  <ul v-else class="max-h-52 overflow-y-auto py-1 space-y-0.5 text-sm">
                    <li v-for="tag in availableTags" :key="tag">
                      <button
                        type="button"
                        @click="toggleTagFilter(tag)"
                        class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition"
                        :class="selectedTags.includes(tag)
                          ? 'bg-sky-50 text-sky-700 font-semibold'
                          : 'text-gray-700 hover:bg-gray-50'"
                      >
                        <span class="truncate">{{ tag }}</span>
                        <i
                          v-if="selectedTags.includes(tag)"
                          class="fa-solid fa-check text-xs text-sky-600"
                        ></i>
                      </button>
                    </li>
                  </ul>

                  <div
                    v-if="selectedTags.length > 0"
                    class="pt-1.5 mt-1 border-t border-gray-100 flex justify-end"
                  >
                    <button
                      type="button"
                      @click="selectedTags = []"
                      class="text-xs font-medium text-gray-500 hover:text-gray-800 px-2 py-1"
                    >
                      Limpiar filtro
                    </button>
                  </div>
                </div>
              </transition>
            </div>

            <button
              type="button"
              @click="onlyFavorites = !onlyFavorites"
              class="w-full sm:w-auto h-10 justify-center px-4 sm:px-5 rounded-lg font-semibold text-sm transition flex items-center gap-2 shrink-0"
              :class="onlyFavorites
                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                : 'text-gray-800 bg-gray-200 hover:bg-gray-300'"
            >
              <i
                :class="onlyFavorites
                  ? 'fa-solid fa-star text-yellow-500'
                  : 'fa-regular fa-star text-gray-600'"
              ></i>
              <span>Favoritos</span>
            </button>
          </div>
        </div>
      </div>

      <CodeModal
        v-if="showInviteModal && group"
        :code="group.invitation_code"
        @close="showInviteModal = false"
      />

      <PremiumLimitModal
        v-if="premiumFeatureModal"
        limit-type="feature"
        :feature-name="premiumFeatureModal"
        @close="premiumFeatureModal = ''"
      />

      <NewFileModal
        v-if="showCreateFileModal && group"
        :group-id="group.group_id"
        :file-to-edit="editingFile"
        @close="closeFileModal"
        @created="addFile"
        @updated="onFileUpdated"
      />

      <BaseModal v-if="fileToDelete" @close="closeDeleteFileModal">
        <div class="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
          <h2 class="font-['Outfit'] font-semibold text-xl text-gray-900 mb-2">
            Confirmar eliminación
          </h2>
          <p class="text-sm text-gray-600 mb-6">
            ¿Estás seguro de que querés eliminar el archivo
            <span class="font-medium text-gray-800">"{{ fileToDelete.name }}"</span>?
            Podés restaurarlo cuando quieras en la pestaña papelera.
          </p>

          <div class="flex justify-end gap-3 mt-6">
            <button
              type="button"
              :disabled="deletingFile"
              @click="closeDeleteFileModal"
              class="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              :disabled="deletingFile"
              @click="confirmDeleteFile"
              class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {{ deletingFile ? "Eliminando..." : "Eliminar" }}
            </button>
          </div>
        </div>
      </BaseModal>

      <div class="flex flex-col lg:items-end mb-6 gap-4 w-full">
        <ButtonsGroup
          v-if="group"
          :group-id="group.group_id"
          @invite="showInviteModal = true"
          @new-file="createFile"
          @leave="handleLeaveGroup"
          @premium-feature="openPremiumFeature"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <CardFile
          :file="null"
          @create="createFile"
        />

        <CardFile
          v-for="file in filteredFiles"
          :key="file.id"
          :file="file"
          @edit="editFile"
          @archive="handleArchiveFile"
          @duplicate="handleDuplicateFile"
          @delete="openDeleteFileModal"
          @favorite="handleToggleFavorite"
        />
      </div>

      <!-- Estado vacío con ilustración estética AntBC -->
      <div
        v-if="!loadingFiles && files.length > 0 && filteredFiles.length === 0"
        class="flex flex-col items-center justify-center py-10 text-center select-none"
      >
        <svg
          class="w-36 h-36 mb-3 select-none"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
          <rect x="62" y="54" width="62" height="78" rx="8" fill="#E5E7EB" />
          <rect x="72" y="64" width="64" height="80" rx="8" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="2" />
          <rect x="84" y="80" width="32" height="6" rx="3" fill="#9CA3AF" />
          <rect x="84" y="93" width="40" height="5" rx="2.5" fill="#D1D5DB" />
          <rect x="84" y="104" width="28" height="5" rx="2.5" fill="#D1D5DB" />
          <circle cx="132" cy="132" r="18" fill="#FEF3C7" stroke="#FDE68A" stroke-width="2" />
          <path
            d="M132 121.5L134.9 127.4L141.4 128.3L136.7 132.9L137.8 139.4L132 136.3L126.2 139.4L127.3 132.9L122.6 128.3L129.1 127.4L132 121.5Z"
            fill="#F59E0B"
          />
          <circle cx="52" cy="76" r="4" fill="#D1D5DB" />
          <circle cx="148" cy="68" r="3.5" fill="#D1D5DB" />
          <circle cx="56" cy="130" r="3" fill="#E5E7EB" />
        </svg>

        <p class="text-sm text-gray-400 italic">
          {{ onlyFavorites && !searchQuery.trim() && selectedTags.length === 0
            ? 'Todavía no tenés documentos marcados como favoritos.'
            : 'No se encontraron documentos con los filtros seleccionados.' }}
        </p>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fetchGroupById, leaveGroup } from "../../services/groups.js";
import {
  getGroupFiles,
  toggleFavoriteFile,
  duplicateFile as duplicateFileService,
  archiveFile as archiveFileService,
  softDeleteFile as softDeleteFileService
} from "../../services/filesService.js";
import NavMobile from '../../components/mobile/NavMobile.vue';
import WelcomeGroup from '../../components/mobile/WelcomeGroup.vue';
import Search from '../../components/mobile/Search.vue';
import ButtonsGroup from '../../components/mobile/ButtonsGroup.vue';
import CardFile from '../../components/mobile/CardFile.vue';
import CodeModal from "../../components/CodeModal.vue";
import PremiumLimitModal from "../../components/PremiumLimitModal.vue";
import NewFileModal from "../../components/NewFileModal.vue";
import BaseModal from "../../components/BaseModal.vue";

const router = useRouter();
const route = useRoute();
const group = ref(null);
const files = ref([]);
const loadingFiles = ref(true);

const showInviteModal = ref(false);
const premiumFeatureModal = ref("");
const showCreateFileModal = ref(false);
const editingFile = ref(null);

const fileToDelete = ref(null);
const deletingFile = ref(false);

const searchQuery = ref("");
const selectedTags = ref([]);
const showTagDropdown = ref(false);
const tagDropdownRef = ref(null);
const onlyFavorites = ref(false);

const availableTags = computed(() => {
  const tagSet = new Set();
  files.value.forEach(file => {
    if (Array.isArray(file.tags)) {
      file.tags.forEach(t => {
        if (t && t.trim()) tagSet.add(t.trim());
      });
    }
  });
  return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
});

const filteredFiles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return files.value.filter(file => {
    if (onlyFavorites.value && !file.is_favorite) {
      return false;
    }

    if (selectedTags.value.length > 0) {
      const fileTags = Array.isArray(file.tags) ? file.tags : [];
      const hasMatchingTag = selectedTags.value.some(tag => fileTags.includes(tag));
      if (!hasMatchingTag) return false;
    }

    if (q) {
      const matchName = (file.name || "").toLowerCase().includes(q);
      const matchTag = (file.tags || []).some(t => t.toLowerCase().includes(q));
      if (!matchName && !matchTag) return false;
    }

    return true;
  });
});

function openPremiumFeature(featureName) {
  premiumFeatureModal.value = featureName;
}

function toggleTagFilter(tag) {
  const idx = selectedTags.value.indexOf(tag);
  if (idx === -1) {
    selectedTags.value.push(tag);
  } else {
    selectedTags.value.splice(idx, 1);
  }
}

function handleClickOutside(event) {
  if (tagDropdownRef.value && !tagDropdownRef.value.contains(event.target)) {
    showTagDropdown.value = false;
  }
}

function createFile() {
  editingFile.value = null;
  showCreateFileModal.value = true;
}

function editFile(file) {
  editingFile.value = file;
  showCreateFileModal.value = true;
}

function closeFileModal() {
  showCreateFileModal.value = false;
  editingFile.value = null;
}

function addFile(newFile) {
  files.value.unshift(newFile);
}

function onFileUpdated(updatedFile) {
  const index = files.value.findIndex(f => f.id === updatedFile.id);
  if (index !== -1) {
    files.value[index] = updatedFile;
  }
}

async function handleToggleFavorite(file) {
  const nextState = !file.is_favorite;
  file.is_favorite = nextState;

  try {
    const updated = await toggleFavoriteFile(file.id, nextState);
    onFileUpdated(updated);
  } catch (err) {
    file.is_favorite = !nextState;
    console.error("Error actualizando favorito:", err);
  }
}

async function handleDuplicateFile(file) {
  try {
    const duplicated = await duplicateFileService(file);
    files.value.unshift(duplicated);
  } catch (err) {
    console.error("Error duplicando archivo:", err);
  }
}

async function handleArchiveFile(file) {
  try {
    await archiveFileService(file.id);
    files.value = files.value.filter(f => f.id !== file.id);
  } catch (err) {
    console.error("Error archivando archivo:", err);
  }
}

function openDeleteFileModal(file) {
  fileToDelete.value = file;
}

function closeDeleteFileModal() {
  if (deletingFile.value) return;
  fileToDelete.value = null;
}

async function confirmDeleteFile() {
  if (!fileToDelete.value || deletingFile.value) return;
  deletingFile.value = true;

  try {
    const targetId = fileToDelete.value.id;
    await softDeleteFileService(targetId);
    files.value = files.value.filter(f => f.id !== targetId);
    fileToDelete.value = null;
  } catch (err) {
    console.error("Error moviendo archivo a papelera:", err);
  } finally {
    deletingFile.value = false;
  }
}

async function handleLeaveGroup() {
  try {
    await leaveGroup(group.value.group_id);
    router.push("/home");
  } catch (err) {
    console.error(err);
  }
}

onMounted(async () => {
  document.addEventListener("click", handleClickOutside);

  try {
    const groupId = route.params.id;
    const [loadedGroup, loadedFiles] = await Promise.all([
      fetchGroupById(groupId),
      getGroupFiles(groupId)
    ]);

    group.value = loadedGroup;
    files.value = loadedFiles;
  } catch (err) {
    console.error(err);
  } finally {
    loadingFiles.value = false;
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<style scoped>
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.15s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>