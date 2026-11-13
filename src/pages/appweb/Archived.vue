<template>
  <div class="flex min-h-screen">
    <NavMobile />

    <main class="flex-1 p-4 md:p-6 pt-20 pb-20 md:pt-6 md:pb-6">
      <h1 class="font-['Outfit'] font-bold text-3xl mb-2">Archivado</h1>
      <p class="text-gray-600 mb-6">
        Acá podés ver todos los proyectos y documentos que archivaste. Podés desarchivar o moverlos a la papelera según necesites.
      </p>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <Loader />
      </div>

      <div
        v-else-if="archivedGroups.length === 0 && archivedFiles.length === 0"
        class="flex flex-col items-center justify-center py-16 text-center select-none"
      >
        <svg
          class="w-36 h-36 mb-3 select-none"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
          <path d="M52 68 C52 62.4772 56.4772 58 62 58 H92 L104 70 H138 C143.523 70 148 74.4772 148 80 V132 C148 137.523 143.523 142 138 142 H62 C56.4772 142 52 137.523 52 132 V68 Z" fill="#E5E7EB" />
          <rect x="68" y="65" width="64" height="40" rx="4" fill="#D1D5DB" />
          <path d="M52 82 C52 76.4772 56.4772 72 62 72 H138 C143.523 72 148 76.4772 148 82 V134 C148 139.523 143.523 144 138 144 H62 C56.4772 144 52 139.523 52 134 V82 Z" fill="#9CA3AF" />
          <rect x="85" y="95" width="30" height="18" rx="4" fill="#6B7280" />
          <rect x="94" y="101" width="12" height="6" rx="3" fill="#FFFFFF" />
        </svg>

        <p class="text-gray-400 text-sm italic">
          Todavía no archivaste proyectos ni documentos.
        </p>
      </div>

      <div v-else class="space-y-8">
        <!-- Proyectos archivados -->
        <section v-if="archivedGroups.length > 0">
          <h2 class="font-['Outfit'] font-semibold text-lg text-gray-800 mb-4">
            Proyectos archivados
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="group in archivedGroups"
              :key="group.id"
              class="bg-white rounded-2xl shadow p-5 flex flex-col gap-3 border border-gray-100 relative"
            >
              <div class="flex justify-between items-start">
                <h3 class="text-lg font-semibold text-gray-900">{{ group.name }}</h3>

                <div class="relative">
                  <ButtonsArchived
                    :group="group"
                    @unarchive="handleUnarchive(group)"
                    @delete="handleDelete(group)"
                  />
                </div>
              </div>

              <div class="text-sm text-gray-500">
                <p>Creación: {{ formatDate(group.created_at) }}</p>
                <p>Miembros: {{ group.members_count || 0 }}</p>
              </div>

              <div>
                <div class="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progreso</span>
                  <span>{{ group.progress || 0 }}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div
                    class="h-2 rounded-full"
                    :style="{ width: (group.progress || 0) + '%', backgroundColor: '#0A88C4' }"
                  ></div>
                </div>
              </div>

              <router-link
                :to="`/group/${group.id}`"
                class="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-800 transition text-center block"
              >
                Ver grupo
              </router-link>
            </div>
          </div>
        </section>

        <!-- Documentos archivados -->
        <section v-if="archivedFiles.length > 0">
          <h2 class="font-['Outfit'] font-semibold text-lg text-gray-800 mb-4">
            Documentos archivados
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="file in archivedFiles"
              :key="file.id"
              class="bg-white rounded-2xl shadow flex flex-col justify-between border border-gray-100 relative"
            >
              <div>
                <img
                  v-if="file.image_url"
                  :src="file.image_url"
                  class="w-full h-36 object-cover rounded-t-2xl"
                />

                <div class="p-5 flex flex-col gap-3">
                  <div class="flex justify-between items-start gap-3">
                    <h3 class="text-lg font-semibold text-gray-900 break-words">
                      {{ file.name }}
                    </h3>

                    <div class="relative shrink-0">
                      <ButtonsArchived
                        :group="file"
                        @unarchive="handleUnarchiveFile(file)"
                        @delete="handleTrashFile(file)"
                      />
                    </div>
                  </div>

                  <div class="text-sm text-gray-500">
                    <p>Grupo: {{ file.group_name }}</p>
                    <p>Archivado: {{ formatDate(file.archived_at) }}</p>
                  </div>

                  <div v-if="file.tags?.length" class="flex flex-wrap gap-1.5">
                    <span
                      v-for="(tag, idx) in file.tags"
                      :key="idx"
                      class="px-2.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700"
                    >
                      {{ tag }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import NavMobile from '../../components/mobile/NavMobile.vue';
import Loader from '../../components/Loader.vue';
import ButtonsArchived from '../../components/mobile/ButtonsArchived.vue';
import { fetchArchivedGroups, unarchiveGroup, deleteGroupPermanent } from '../../services/groups.js';
import { fetchArchivedFiles, unarchiveFile, softDeleteFile } from '../../services/filesService.js';

const archivedGroups = ref([]);
const archivedFiles = ref([]);
const loading = ref(false);

async function loadArchived() {
  loading.value = true;
  try {
    const [groupsData, filesData] = await Promise.all([
      fetchArchivedGroups(),
      fetchArchivedFiles()
    ]);
    archivedGroups.value = groupsData;
    archivedFiles.value = filesData;
  } catch (err) {
    console.error('Error cargando archivados:', err);
  } finally {
    loading.value = false;
  }
}

async function handleUnarchive(group) {
  try {
    await unarchiveGroup(group.id);
    archivedGroups.value = archivedGroups.value.filter(g => g.id !== group.id);
  } catch (err) {
    console.error('Error desarchivando grupo:', err);
  }
}

async function handleDelete(group) {
  try {
    await deleteGroupPermanent(group.id);
    archivedGroups.value = archivedGroups.value.filter(g => g.id !== group.id);
  } catch (err) {
    console.error('Error eliminando grupo archivado:', err);
  }
}

async function handleUnarchiveFile(file) {
  try {
    await unarchiveFile(file.id);
    archivedFiles.value = archivedFiles.value.filter(f => f.id !== file.id);
  } catch (err) {
    console.error('Error desarchivando documento:', err);
  }
}

async function handleTrashFile(file) {
  try {
    await softDeleteFile(file.id);
    archivedFiles.value = archivedFiles.value.filter(f => f.id !== file.id);
  } catch (err) {
    console.error('Error moviendo documento a papelera:', err);
  }
}

function formatDate(value) {
  try {
    if (!value) return '-';
    return new Date(value).toLocaleDateString();
  } catch {
    return String(value);
  }
}

onMounted(() => {
  loadArchived();
});
</script>