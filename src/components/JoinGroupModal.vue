<template>
    <div>
        <BaseModal v-if="!showLimitModal" @close="$emit('close')">
            <div class="bg-white p-6 rounded-2xl shadow w-full max-w-sm z-10">
                <h2 class="font-['Outfit'] font-medium text-xl text-gray-900 mb-4">
                    Unirse a grupo
                </h2>

                <div class="space-y-3">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Código de acceso
                        </label>
                        <input
                            v-model="code"
                            placeholder="Ej: ABC123"
                            class="w-full px-4 py-2 rounded-lg border border-gray-300
                            focus:outline-none focus:ring-2 focus:ring-blue-300 uppercase"
                        />
                    </div>

                    <p v-if="error" class="text-red-500 text-sm">
                        {{ error }}
                    </p>
                </div>

                <div class="flex justify-end gap-3 mt-5">
                    <button
                        type="button"
                        @click="$emit('close')"
                        class="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"    
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        :disabled="joining"
                        @click="handleJoin"
                        class="px-5 py-2 rounded-lg btn-primary text-white font-semibold transition disabled:opacity-50"
                    >
                        {{ joining ? "Uniéndose…" : "Unirse" }}
                    </button>
                </div>
            </div>
        </BaseModal>

        <PremiumLimitModal
            v-if="showLimitModal"
            limit-type="members"
            :current-count="MAX_MEMBERS_PER_GROUP"
            :max-items="MAX_MEMBERS_PER_GROUP"
            @close="closeLimitModal"
        />
    </div>
</template>

<script setup>
import { ref } from "vue";
import BaseModal from "./BaseModal.vue";
import PremiumLimitModal from "./PremiumLimitModal.vue";
import { joinGroupByCode, MAX_MEMBERS_PER_GROUP } from "../services/groups";

const emit = defineEmits(["close", "joined"]);

const code = ref("");
const error = ref(null);
const showLimitModal = ref(false);
const joining = ref(false);

function closeLimitModal() {
    showLimitModal.value = false;
    emit("close");
}

async function handleJoin() {
    error.value = null;
    joining.value = true;

    try {
        await joinGroupByCode(code.value);
        emit("joined");
        emit("close");
    } catch (err) {
        if (err?.code === "LIMIT_REACHED") {
            showLimitModal.value = true;
            return;
        }
        error.value = err?.message || "No se pudo unir al grupo.";
    } finally {
        joining.value = false;
    }
}
</script>