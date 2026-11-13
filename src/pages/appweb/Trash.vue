<template>
  <div class="flex min-h-screen">
    <NavMobile />

    <main class="flex-1 p-4 md:p-6 pt-20 pb-20 md:pt-6 md:pb-6">
      <h1 class="font-['Outfit'] font-bold text-3xl mb-2">Papelera</h1>
      <p class="text-gray-600 mb-6">
        Los grupos y documentos eliminados se pueden restaurar o eliminar permanentemente.
      </p>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <Loader />
      </div>

      <div
        v-else-if="trashedGroups.length === 0 && trashedFiles.length === 0"
        class="flex flex-col items-center justify-center py-16 text-center select-none"
      >
        <svg
          class="w-36 h-36 mb-3 select-none"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="75" fill="#F3F4F6" />
          <path d="M88 48 C88 43.5 93.3726 40 100 40 C106.627 40 112 43.5 112 48" stroke="#6B7280" stroke-width="3.5" stroke-linecap="round" fill="none" />
          <rect x="58" y="50" width="84" height="9" rx="4.5" fill="#6B7280" />
          <path d="M66 65 L71 137 C71.5 142.5 76 147 81.5 147 H118.5 C124 147 128.5 142.5 129 L134 65 H66 Z" fill="#9CA3AF" />
          <rect x="80" y="78" width="6" height="52" rx="3" fill="#FFFFFF" opacity="0.8" />
          <rect x="97" y="78" width="6" height="52" rx="3" fill="#FFFFFF" opacity="0.8" />
          <rect x="114" y="78" width="6" height="52" rx="3" fill="#FFFFFF" opacity="0.8" />
          <circle cx="145" cy="65" r="4.5" fill="#D1D5DB" />
          <circle cx="52" cy="78" r="3.5" fill="#D1D5DB" />
          <circle cx="140" cy="122" r="3" fill="#E5E7EB" />
        </svg>

        <p class="text-gray-400 text-sm italic">
          No hay elementos en papelera.
        </p>
      </div>

      <div v-else class="space-y-8">
        <!-- Proyectos eliminados -->
        <section v-if="trashedGroups.length > 0">
          <h2 class="font-['Outfit'] font-semibold text-lg text-gray-800 mb-4">
            Proyectos eliminados
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="group in trashedGroups"
              :key="group.id"
              class="bg-white rounded-2xl shadow p-5 flex flex-col gap-3 border border-gray-100 relative"
            >
              <div class="flex justify-between items-start">
                <h3 class="text-lg font-semibold text-gray-900">{{ group.name }}</h3>

                <div class="relative">
                  <ButtonsTrash
                    :group="group"
                    @restore="handleRestore(group)"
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

        <!-- Documentos eliminados -->
        <section v-if="trashedFiles.length > 0">
          <h2 class="font-['Outfit'] font-semibold text-lg text-gray-800 mb-4">
            Documentos eliminados
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="file in trashedFiles"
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
                      <ButtonsTrash
                        :group="file"
                        @restore="handleRestoreFile(file)"
                        @delete="handleDeleteFilePermanent(file)"
                      />
                    </div>
                  </div>

                  <div class="text-sm text-gray-500">
                    <p>Grupo: {{ file.group_name }}</p>
                    <p>Eliminado: {{ formatDate(file.deleted_at) }}</p>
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
import ButtonsTrash from '../../components/mobile/ButtonsTrash.vue';
import { fetchTrashedGroups, restoreGroup, deleteGroupPermanent } from '../../services/groups.js';
import { fetchTrashedFiles, restoreFile, deleteFilePermanent } from '../../services/filesService.js';

const loading = ref(false);
const trashedGroups = ref([]);
const trashedFiles = ref([]);

async function loadTrashed() {
  loading.value = true;
  try {
    const [groupsData, filesData] = await Promise.all([
      fetchTrashedGroups(),
      fetchTrashedFiles()
    ]);
    trashedGroups.value = groupsData;
    trashedFiles.value = filesData;
  } catch (err) {
    console.error('Error cargando papelera:', err);
  } finally {
    loading.value = false;
  }
}

async function handleRestore(group) {
  try {
    await restoreGroup(group.id);
    trashedGroups.value = trashedGroups.value.filter(g => g.id !== group.id);
  } catch (err) {
    console.error('Error restaurando grupo:', err);
  }
}

async function handleDelete(group) {
  try {
    await deleteGroupPermanent(group.id);
    trashedGroups.value = trashedGroups.value.filter(g => g.id !== group.id);
  } catch (err) {
    console.error('Error eliminando grupo permanentemente:', err);
  }
}

async function handleRestoreFile(file) {
  try {
    await restoreFile(file.id);
    trashedFiles.value = trashedFiles.value.filter(f => f.id !== file.id);
  } catch (err) {
    console.error('Error restaurando documento:', err);
  }
}

async function handleDeleteFilePermanent(file) {
  try {
    await deleteFilePermanent(file.id);
    trashedFiles.value = trashedFiles.value.filter(f => f.id !== file.id);
  } catch (err) {
    console.error('Error eliminando documento definitivamente:', err);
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
  loadTrashed();
});
</script>