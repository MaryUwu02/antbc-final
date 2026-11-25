<template>
  <div class="min-h-screen bg-[#f3f4f6] flex flex-col items-center justify-center px-4 py-12 text-center select-none">
    <div class="max-w-md w-full bg-white rounded-2xl shadow-sm border border-[#e5dfd4] p-8 sm:p-10 flex flex-col items-center">
      <!-- Ilustración SVG estilo AntBC -->
      <svg
        class="w-44 h-44 mb-4 select-none"
        viewBox="0 0 220 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="110" cy="100" r="76" fill="#F3F4F6" />

        <!-- Documento / hoja perdida -->
        <rect
          x="64"
          y="46"
          width="74"
          height="94"
          rx="12"
          fill="#FFFFFF"
          stroke="#D1D5DB"
          stroke-width="2.5"
        />
        <rect x="78" y="64" width="36" height="6" rx="3" fill="#9CA3AF" />
        <rect x="78" y="77" width="46" height="5" rx="2.5" fill="#E5E7EB" />
        <rect x="78" y="88" width="30" height="5" rx="2.5" fill="#E5E7EB" />

        <!-- Etiqueta 404 en color marca -->
        <rect x="76" y="106" width="50" height="20" rx="6" fill="#FFE6DC" />
        <text
          x="101"
          y="120"
          text-anchor="middle"
          fill="#E3562B"
          font-family="Outfit, sans-serif"
          font-weight="700"
          font-size="11"
        >
          404
        </text>

        <!-- Lupa / brújula de búsqueda -->
        <circle
          cx="142"
          cy="126"
          r="22"
          fill="#FFFFFF"
          stroke="#E3562B"
          stroke-width="3.5"
        />
        <path
          d="M158 142 L173 157"
          stroke="#E3562B"
          stroke-width="4.5"
          stroke-linecap="round"
        />
        <path
          d="M136 121 C136 117.5 138.8 115 142 115 C145.2 115 148 117.5 148 120.5 C148 123 145.5 124.5 143 126 V128"
          stroke="#332926"
          stroke-width="2.5"
          stroke-linecap="round"
        />
        <circle cx="143" cy="133" r="1.6" fill="#332926" />

        <!-- Detalles flotantes -->
        <circle cx="48" cy="70" r="4" fill="#D1D5DB" />
        <circle cx="168" cy="62" r="3.5" fill="#E5E7EB" />
        <circle cx="54" cy="138" r="3" fill="#E5E7EB" />
      </svg>

      <span class="px-3 py-1 rounded-full bg-[#FFE6DC] text-[#E3562B] font-['Outfit'] font-bold text-xs tracking-wide uppercase mb-3">
        Error 404
      </span>

      <h1 class="font-['Outfit'] font-bold text-2xl sm:text-3xl text-[#332926] mb-2">
        Página no encontrada
      </h1>

      <p class="font-['Nunito'] text-sm sm:text-base text-gray-500 mb-7 leading-relaxed">
        La ruta que intentaste abrir no existe, fue movida o ya no está disponible.
      </p>

      <div class="flex flex-col sm:flex-row gap-3 w-full">
        <button
          type="button"
          @click="goBack"
          class="flex-1 px-5 py-2.5 rounded-xl border border-[#e5dfd4] bg-white text-[#4d4741] hover:bg-[#faf8f3] font-semibold text-sm transition flex items-center justify-center gap-2"
        >
          <i class="fa-solid fa-arrow-left text-xs"></i>
          Volver atrás
        </button>

        <router-link
          to="/home"
          class="flex-1 btn-primary px-5 py-2.5 rounded-xl text-white font-semibold text-sm transition flex items-center justify-center gap-2"
        >
          <i class="fa-solid fa-house text-xs"></i>
          Ir al inicio
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

function goBack() {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/home');
  }
}
</script>