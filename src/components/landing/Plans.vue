<template>
  <section id="plans" ref="sectionRef" class="py-16">
    <div class="max-w-6xl mx-auto px-6 space-y-12 flex flex-col items-center">

      <h2
        :class="[
          'font-[\'Outfit\'] text-color text-3xl md:text-4xl font-extrabold text-center opacity-0',
          isVisible && 'animate-fade-up'
        ]"
      >
        Planes
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">

        <!-- USUARIO COMÚN -->
        <div
          :class="[
            'bg-white rounded-2xl shadow-lg p-6 sm:p-8 flex flex-col justify-between border border-gray-200 opacity-0',
            isVisible && 'animate-fade-up'
          ]"
          style="animation-delay: 0.15s"
        >
          <div>
            <h3 class="font-['Outfit'] text-2xl font-semibold text-gray-900 mb-4">
              Usuario común
            </h3>

            <p class="text-gray-600 mb-6">
              Ideal para comenzar y organizar tus equipos sin costos.
            </p>

            <ul class="space-y-4 text-gray-700 mb-6">
              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Límite de 10 archivos por carpeta.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Hasta 3 proyectos activos simultáneamente.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Límite de 5 integrantes por grupo.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Uso limitado de herramientas.</span>
              </li>
            </ul>
          </div>

          <div class="mt-4 flex justify-center">
            <router-link
              to="/register"
              class="inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-gray-100 text-gray-900 font-semibold hover:bg-gray-200 transition-all duration-300 ease-in-out"
            >
              Comenzar Gratis
            </router-link>
          </div>
        </div>

        <!-- USUARIO PREMIUM -->
        <div
          :class="[
            'bg-white rounded-2xl shadow-lg p-6 sm:p-8 flex flex-col justify-between border border-gray-200 opacity-0',
            isVisible && 'animate-fade-up'
          ]"
          style="animation-delay: 0.3s"
        >
          <div>
            <h3 class="font-['Outfit'] text-2xl font-semibold text-gray-900 mb-4">
              Usuario premium
            </h3>

            <p class="text-gray-600 mb-6">
              Perfecto para equipos que necesitan herramientas avanzadas y capacidad ilimitada.
            </p>

            <ul class="space-y-4 text-gray-700 mb-6">
              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Uso ilimitado de proyectos.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Almacenamiento ampliado.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Uso ilimitado de herramientas.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Cantidad de grupos ilimitados.</span>
              </li>

              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-[#E85A2A] mt-1 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Enlazado de AntBC a Google Drive y Google Calendar.</span>
              </li>
            </ul>
          </div>

          <div class="mt-4 flex justify-center">
            <router-link
              to="/register"
              class="inline-flex items-center justify-center px-5 py-3 rounded-2xl font-semibold transition-all duration-300 ease-in-out btn-primary"
            >
              Elegir Premium
            </router-link>
          </div>
        </div>

      </div>

    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const sectionRef = ref(null);
const isVisible = ref(false);

let observer = null;

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        isVisible.value = true;
        observer.disconnect();
      }
    },
    { threshold: 0.2 }
  );

  if (sectionRef.value) observer.observe(sectionRef.value);
});

onUnmounted(() => {
  if (observer) observer.disconnect();
});
</script>

<style>
@keyframes fadeUp {
  0% {
    opacity: 0;
    transform: translateY(40px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-up {
  animation: fadeUp 0.8s ease-out forwards;
}
</style>