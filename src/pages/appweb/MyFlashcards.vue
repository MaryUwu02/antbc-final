<template>
    <div class="flex min-h-screen">

        <NavMobile />

        <main class="flex-1 p-4 pt-20 pb-20 md:p-6">

            <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">

                <div class="flex items-start gap-4">
                    <div class="relative group mt-0.5 shrink-0">
                        <button
                            type="button"
                            @click="goBackToGroup"
                            aria-label="Volver al grupo"
                            class="w-11 h-11 rounded-xl border border-[#e5dfd4]
                            bg-white text-[#8e867b] hover:text-[#4d4741]
                            hover:bg-[#faf8f3] flex items-center justify-center
                            transition-all duration-300"
                        >
                            <i class="fa-solid fa-arrow-left"></i>
                        </button>

                        <span
                            class="absolute left-full top-1/2 -translate-y-1/2 ml-3
                            px-3 py-1.5 rounded-lg bg-black
                            text-white text-sm opacity-0 group-hover:opacity-100
                            pointer-events-none transition-all duration-200
                            whitespace-nowrap z-50 shadow-md"
                        >
                            Volver al grupo
                        </span>
                    </div>

                    <div>
                        <h1 class="font-['Outfit'] font-bold text-3xl mb-2">
                            Mis flashcards
                        </h1>

                        <p class="text-gray-600">
                            Creá y organizá tus tarjetas de estudio.
                        </p>
                    </div>
                </div>

                <button
                    @click="showCreateModal = true"
                    class="self-start md:self-auto px-5 py-3 rounded-xl bg-[#34A469] text-white
                    font-semibold hover:bg-[#2f955e] transition"
                >
                    <i class="fa-solid fa-plus mr-2"></i>
                    Crear flashcard
                </button>

            </div>

            <CreateFlashcardModal
                v-if="showCreateModal && group"
                :group-id="group.group_id"
                @close="showCreateModal = false"
                @created="addFlashcard"
            />

            <div
                v-if="flashcards.length"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >

                <Flashcard
                    v-for="flashcard in flashcards"
                    :key="flashcard.flashcard_id"
                    :flashcard="flashcard"
                    @deleted="removeFlashcard"
                />

            </div>

            <div
                v-else
                class="flex flex-col items-center justify-center
                min-h-[400px] text-center"
            >
                <p class="text-gray-500 font-body text-sm italic mt-2">
                    Creá tu primera unidad para comenzar a estudiar.
                </p>
            </div>

        </main>

    </div>
</template>
<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

import NavMobile from "../../components/mobile/NavMobile.vue";
import CreateFlashcardModal from "../../components/mobile/CreateFlashcardModal.vue";
import Flashcard from "./Flashcard.vue";

import { fetchGroupById } from "../../services/groups.js";
import { getFlashcards } from "../../services/flashcard.js";

const route = useRoute();
const router = useRouter();

const group = ref(null);
const showCreateModal = ref(false);
const flashcards = ref([]);

function goBackToGroup() {
    const groupId = group.value?.group_id || route.params.id;
    if (groupId) {
        router.push(`/group/${groupId}`);
    } else {
        router.back();
    }
}

function addFlashcard(newFlashcard) {
    flashcards.value.unshift(newFlashcard);
    showCreateModal.value = false;
}
function removeFlashcard(flashcardId) {
    flashcards.value = flashcards.value.filter(
        flashcard => flashcard.flashcard_id !== flashcardId
    );
}
onMounted(async () => {
    try {
        const groupId = route.params.id;

        group.value = await fetchGroupById(groupId);

        flashcards.value = await getFlashcards(groupId);

    } catch (err) {
        console.error("Error cargando flashcards:", err);
    }
});
</script>