
<template>
    <div v-if="editor" class="w-full">

        <div class="bg-white border border-[#e9e4dc] rounded-t-2xl px-3 py-3 shadow-sm">

            <div class="flex flex-wrap items-center gap-3">

                <div class="flex items-center gap-1">
                    <button
                        type="button"
                        @click="editor.chain().focus().toggleBold().run()"
                        :class="{ 'is-active': editor.isActive('bold') }"
                        class="toolbar-button"
                        title="Negrita"
                    >
                        <i class="fa-solid fa-bold"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().toggleItalic().run()"
                        :class="{ 'is-active': editor.isActive('italic') }"
                        class="toolbar-button"
                        title="Cursiva"
                    >
                        <i class="fa-solid fa-italic"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().toggleUnderline().run()"
                        :class="{ 'is-active': editor.isActive('underline') }"
                        class="toolbar-button"
                        title="Subrayado"
                    >
                        <i class="fa-solid fa-underline"></i>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <div class="flex items-center gap-1">
                    <button
                        type="button"
                        @click="editor.chain().focus().setParagraph().run()"
                        :class="{ 'is-active': editor.isActive('paragraph') }"
                        class="toolbar-button"
                        title="Texto normal"
                    >
                        <i class="fa-solid fa-paragraph"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
                        :class="{ 'is-active': editor.isActive('heading', { level: 1 }) }"
                        class="toolbar-button font-bold"
                        title="Título principal"
                    >
                        H1
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
                        :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
                        class="toolbar-button font-bold"
                        title="Subtítulo"
                    >
                        H2
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <div class="flex items-center gap-1">
                    <button
                        type="button"
                        @click="editor.chain().focus().setTextAlign('left').run()"
                        :class="{ 'is-active': editor.isActive({ textAlign: 'left' }) }"
                        class="toolbar-button"
                        title="Alinear a la izquierda"
                    >
                        <i class="fa-solid fa-align-left"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().setTextAlign('center').run()"
                        :class="{ 'is-active': editor.isActive({ textAlign: 'center' }) }"
                        class="toolbar-button"
                        title="Centrar"
                    >
                        <i class="fa-solid fa-align-center"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().setTextAlign('right').run()"
                        :class="{ 'is-active': editor.isActive({ textAlign: 'right' }) }"
                        class="toolbar-button"
                        title="Alinear a la derecha"
                    >
                        <i class="fa-solid fa-align-right"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().setTextAlign('justify').run()"
                        :class="{ 'is-active': editor.isActive({ textAlign: 'justify' }) }"
                        class="toolbar-button"
                        title="Justificar"
                    >
                        <i class="fa-solid fa-align-justify"></i>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <div class="flex items-center gap-1">
                    <button
                        type="button"
                        @click="editor.chain().focus().toggleBulletList().run()"
                        :class="{ 'is-active': editor.isActive('bulletList') }"
                        class="toolbar-button"
                        title="Lista con viñetas"
                    >
                        <i class="fa-solid fa-list-ul"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().toggleOrderedList().run()"
                        :class="{ 'is-active': editor.isActive('orderedList') }"
                        class="toolbar-button"
                        title="Lista numerada"
                    >
                        <i class="fa-solid fa-list-ol"></i>
                    </button>
                </div>

                <div class="toolbar-divider"></div>

                <div class="flex items-center gap-1">
                    <button
                        type="button"
                        @click="editor.chain().focus().undo().run()"
                        class="toolbar-button"
                        title="Deshacer"
                    >
                        <i class="fa-solid fa-rotate-left"></i>
                    </button>

                    <button
                        type="button"
                        @click="editor.chain().focus().redo().run()"
                        class="toolbar-button"
                        title="Rehacer"
                    >
                        <i class="fa-solid fa-rotate-right"></i>
                    </button>
                </div>

            </div>
        </div>

        <div class="bg-white border-x border-b border-[#e9e4dc]
                    rounded-b-2xl min-h-[600px] px-6 py-8
                    md:px-12 md:py-12 shadow-sm">

            <EditorContent :editor="editor" />

        </div>
    </div>
</template>

<script setup>
import { EditorContent } from '@tiptap/vue-3'

defineProps({
    editor: {
        type: Object,
        default: null
    }
})
</script>

<style scoped>
.toolbar-button {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    color: #777067;
    font-size: 14px;
    transition: all 0.2s ease;
}

.toolbar-button:hover {
    background: #f5f1e9;
    color: #4d4741;
}

.toolbar-button.is-active {
    background: #fce9e2;
    color: #E3562B;
}

.toolbar-divider {
    width: 1px;
    height: 25px;
    background: #e9e4dc;
}

:deep(.ProseMirror) {
    min-height: 500px;
    outline: none;
    color: #38332f;
    font-family: 'Nunito', sans-serif;
    font-size: 16px;
    line-height: 1.8;
}

:deep(.ProseMirror p) {
    margin-bottom: 12px;
}

:deep(.ProseMirror h1) {
    font-family: 'Outfit', sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: #2D2926;
    line-height: 1.3;
    margin: 24px 0 14px;
}

:deep(.ProseMirror h2) {
    font-family: 'Outfit', sans-serif;
    font-size: 23px;
    font-weight: 700;
    color: #2D2926;
    line-height: 1.4;
    margin: 20px 0 12px;
}

:deep(.ProseMirror ul),
:deep(.ProseMirror ol) {
    padding-left: 26px;
    margin: 14px 0;
}

:deep(.ProseMirror ul) {
    list-style: disc;
}

:deep(.ProseMirror ol) {
    list-style: decimal;
}

:deep(.ProseMirror li) {
    padding-left: 5px;
    margin-bottom: 5px;
}

:deep(.ProseMirror li p) {
    margin-bottom: 4px;
}

:deep(.ProseMirror strong) {
    font-weight: 800;
}

:deep(.ProseMirror u) {
    text-decoration: underline;
}

:deep(.ProseMirror p.is-editor-empty:first-child::before) {
    content: 'Comenzá a escribir aquí...';
    color: #b8b0a6;
    pointer-events: none;
    float: left;
    height: 0;
}
</style>