<template>
    <BaseModal @close="close">

        <div class="relative bg-white rounded-2xl shadow p-6 w-full max-w-md z-10">

            <h2 class="font-['Outfit'] font-medium text-xl text-gray-900 mb-4">
                {{ fileToEdit ? 'Editar archivo' : 'Crear nuevo archivo' }}
            </h2>

            <form @submit.prevent="onSubmit" class="space-y-4">

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        Nombre
                    </label>
                    <input
                        v-model="form.name"
                        type="text"
                        class="w-full px-4 py-2 rounded-lg border border-gray-300
                        focus:outline-none focus:ring-2 focus:ring-blue-300"
                        :class="{ 'border-red-500': errors.name }"
                    />
                    <p v-if="errors.name" class="text-red-500 text-sm mt-1">
                        {{ errors.name }}
                    </p>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                        Etiquetas
                    </label>

                    <input
                        v-model="tagsInput"
                        type="text"
                        placeholder="Separa por comas; wireframes, speech, entrega..."
                        class="w-full px-4 py-2 rounded-lg border border-gray-300
                        focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />

                    <div class="flex flex-wrap gap-2 mt-2">
                        <span
                            v-for="(tag, index) in form.tags"
                            :key="index"
                            class="px-2.5 py-1 text-xs rounded-full bg-gray-200 text-gray-700"
                        >
                            {{ tag }}
                        </span>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                        Imagen (opcional)
                    </label>

                    <input
                        type="file"
                        accept="image/*"
                        @change="onImageChange"
                        class="w-full text-sm"
                    />

                    <div v-if="imagePreview" class="mt-2">
                        <img
                            :src="imagePreview"
                            class="w-full h-40 object-cover rounded-lg border"
                        />
                    </div>
                </div>

                <p v-if="submitError" class="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                    {{ submitError }}
                </p>

                <div class="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        @click="close"
                        class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        :disabled="loading"
                        class="px-5 py-2 rounded-lg btn-primary text-white font-semibold transition disabled:opacity-50"
                    >
                        {{ loading
                            ? (fileToEdit ? "Guardando..." : "Creando...")
                            : (fileToEdit ? "Guardar" : "Crear") }}
                    </button>
                </div>

            </form>

        </div>

    </BaseModal>
</template>

<script setup>
import { ref, watch } from "vue"
import BaseModal from "./BaseModal.vue"
import { createFile, updateFile } from "../services/filesService.js"

const props = defineProps({
    groupId: {
        type: String,
        required: true
    },
    fileToEdit: {
        type: Object,
        default: null
    }
})

const emit = defineEmits(["close", "created", "updated"])

const loading = ref(false)
const submitError = ref("")

const form = ref({
    name: props.fileToEdit?.name || "",
    tags: Array.isArray(props.fileToEdit?.tags) ? [...props.fileToEdit.tags] : [],
    image: null
})

const tagsInput = ref(
    Array.isArray(props.fileToEdit?.tags) ? props.fileToEdit.tags.join(", ") : ""
)
const imagePreview = ref(props.fileToEdit?.image_url || null)

const errors = ref({
    name: null
})

function parseTags(raw) {
    return [...new Set(
        (raw || "")
            .split(",")
            .map(t => t.trim())
            .filter(t => t.length > 0)
    )]
}

function close() {
    if (loading.value) return
    emit("close")
}

watch(tagsInput, (val) => {
    form.value.tags = parseTags(val)
})

function onImageChange(e) {
    const file = e.target.files[0]
    if (!file) return

    form.value.image = file
    imagePreview.value = URL.createObjectURL(file)
}

async function onSubmit() {
    errors.value.name = null
    submitError.value = ""

    if (!form.value.name.trim()) {
        errors.value.name = "El nombre es obligatorio"
        return
    }

    const parsedTags = parseTags(tagsInput.value)
    loading.value = true

    try {
        if (props.fileToEdit?.id) {
            const updated = await updateFile(props.fileToEdit.id, {
                group_id: props.groupId,
                name: form.value.name,
                tags: parsedTags,
                ...(form.value.image ? { imageFile: form.value.image } : {})
            })
            emit("updated", updated)
        } else {
            const created = await createFile({
                groupId: props.groupId,
                name: form.value.name,
                tags: parsedTags,
                imageFile: form.value.image
            })
            emit("created", created)
        }

        emit("close")
    } catch (err) {
        console.error("Error guardando archivo:", err)
        submitError.value = err?.message || "No se pudo guardar el archivo."
    } finally {
        loading.value = false
    }
}
</script>