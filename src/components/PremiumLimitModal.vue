<template>
  <BaseModal @close="close">
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-md z-10 p-6 sm:p-7 relative border border-[#e5dfd4]">
      <button
        type="button"
        @click="close"
        aria-label="Cerrar"
        class="absolute top-4 right-4 w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>

      <div class="w-12 h-12 rounded-2xl bg-[#FFE6DC] text-[#E3562B] flex items-center justify-center mb-4">
        <i class="fa-solid fa-crown text-xl"></i>
      </div>

      <span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-['Outfit'] font-semibold text-xs mb-2">
        {{ content.badge }}
      </span>

      <h2 class="font-['Outfit'] font-bold text-xl text-[#140E0C] mb-2">
        {{ content.title }}
      </h2>

      <p class="font-['Nunito'] text-sm text-gray-600 leading-relaxed mb-5">
        {{ content.description }}
      </p>

      <div class="bg-[#FAF8F3] border border-[#e5dfd4] rounded-xl p-4 mb-6 space-y-2 text-xs sm:text-sm text-[#4d4741]">
        <p class="font-['Outfit'] font-semibold text-[#140E0C] mb-1">
          Con AntBC Premium desbloqueás:
        </p>
        <div class="flex items-center gap-2">
          <i class="fa-solid fa-check text-[#34A469] text-xs"></i>
          <span>Tableros Kanban y Seguimiento de avance</span>
        </div>
        <div class="flex items-center gap-2">
          <i class="fa-solid fa-check text-[#34A469] text-xs"></i>
          <span>Elementos ilimitados por carpeta</span>
        </div>
        <div class="flex items-center gap-2">
          <i class="fa-solid fa-check text-[#34A469] text-xs"></i>
          <span>Grupos y proyectos ilimitados</span>
        </div>
        <div class="flex items-center gap-2">
          <i class="fa-solid fa-check text-[#34A469] text-xs"></i>
          <span>Más de 5 miembros por equipo</span>
        </div>
      </div>

      <div class="flex flex-col-reverse sm:flex-row justify-end gap-2.5">
        <button
          type="button"
          @click="close"
          class="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
        >
          Entendido
        </button>

        <button
          type="button"
          @click="close"
          class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#E3562B] hover:bg-[#cf4922] text-white font-semibold text-sm transition flex items-center justify-center gap-2"
        >
          <i class="fa-solid fa-crown text-xs"></i>
          Pasarse a Plan Premium
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import { computed } from "vue";
import BaseModal from "./BaseModal.vue";

const props = defineProps({
  limitType: {
    type: String,
    default: "items", // 'items' | 'groups' | 'members' | 'feature'
  },
  featureName: {
    type: String,
    default: "",
  },
  currentCount: {
    type: Number,
    default: 10,
  },
  maxItems: {
    type: Number,
    default: 10,
  },
});

const emit = defineEmits(["close"]);

const content = computed(() => {
  if (props.limitType === "feature") {
    const name = props.featureName || "Esta herramienta";
    return {
      badge: "Herramienta exclusiva · Plan Premium",
      title: `${name} está disponible en Plan Premium`,
      description: `La vista de ${name} forma parte de las herramientas avanzadas de organización y productividad de AntBC. Pasate al Plan Premium para habilitarla en todos tus grupos.`,
    };
  }

  if (props.limitType === "groups") {
    const max = props.maxItems || 3;
    const count = props.currentCount ?? max;
    return {
      badge: `Plan Gratuito · ${count}/${max} grupos`,
      title: "Alcanzaste el límite de grupos creados",
      description: `Tu cuenta gratuita permite crear hasta ${max} grupos o proyectos activos. Para crear más espacios de trabajo sin límites, es necesario pasarse al Plan Premium.`,
    };
  }

  if (props.limitType === "members") {
    const max = props.maxItems || 5;
    const count = props.currentCount ?? max;
    return {
      badge: `Plan Gratuito · ${count}/${max} miembros`,
      title: "Este grupo alcanzó el límite de miembros",
      description: `Cada grupo permite hasta ${max} integrantes en la versión gratuita. Para sumar más miembros al equipo, se requiere desbloquear el Plan Premium.`,
    };
  }

  const max = props.maxItems || 10;
  const count = props.currentCount ?? max;
  return {
    badge: `Plan Gratuito · ${count}/${max} elementos`,
    title: "Alcanzaste el límite de archivos de esta carpeta",
    description: `Cada carpeta permite hasta ${max} elementos (documentos, archivos, tareas o enlaces) en la versión gratuita. Para seguir agregando contenido sin límites, pasate al Plan Premium.`,
  };
});

function close() {
  emit("close");
}
</script>