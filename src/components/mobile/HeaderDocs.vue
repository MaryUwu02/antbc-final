<template>
    <div class="flex flex-col gap-4 sm:gap-5 mb-6 sm:mb-8 min-w-0">

        <div class="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-400">
            <p class="shrink-0">
                Mis grupos
            </p>

            <span>/</span>

            <router-link
                :to="`/group/${group.group_id}`"
                class="hover:text-[#140E0C] hover:underline transition truncate max-w-[140px] sm:max-w-none"
            >
                {{ group.name }}
            </router-link>

            <span>/</span>

            <span class="text-[#140E0C] font-medium truncate max-w-[160px] sm:max-w-none">
                {{ file.name }}
            </span>
        </div>

        <div class="flex flex-col gap-2.5 sm:gap-3 min-w-0">
            <h1 class="font-['Outfit'] font-bold text-2xl sm:text-3xl text-[#140E0C] break-words">
                {{ file.name }}
            </h1>

            <div class="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-gray-500">
                <span>
                    <i class="fa-regular fa-folder-open mr-1"></i>
                    {{ items.length }} elementos creados
                </span>

                <span>
                    <i class="fa-regular fa-clock mr-1"></i>
                    Última modificación: {{ formattedDate }}
                </span>
            </div>
        </div>

        <div
            v-if="file.tags && file.tags.length > 0"
            class="flex flex-wrap items-center gap-2"
        >
            <span
                v-for="(tag, index) in file.tags"
                :key="index"
                class="px-3 py-1 rounded-full text-xs font-medium bg-[#FFD99A] text-[#140E0C]"
            >
                {{ typeof tag === 'string' ? tag : tag.name }}
            </span>
        </div>

    </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
    group: {
        type: Object,
        required: true
    },
    file: {
        type: Object,
        required: true
    },
    items: {
        type: Array,
        default: () => []
    }
})

const formattedDate = computed(() => {
    const date = props.file?.updated_at || props.file?.created_at

    if (!date) return 'Sin modificaciones'

    return new Date(date).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
})
</script>