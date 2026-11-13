<template>
  <section ref="sectionRef" class="py-16">
    <div class="max-w-6xl mx-auto px-6 space-y-16">

      <h2
        :class="[
          'text-color text-3xl md:text-4xl font-extrabold text-center opacity-0',
          isVisible && 'animate-fade-up'
        ]"
      >
        Tus herramientas favoritas
      </h2>

      <div class="grid grid-cols-1 md:max-w-2xl md:mx-auto lg:max-w-none lg:grid-cols-3 gap-8">

        <div
          :class="[
            'featuresOne relative rounded-3xl shadow-md text-center overflow-hidden min-h-120 flex flex-col opacity-0',
            isVisible && 'animate-fade-up'
          ]"
          style="animation-delay: 0.1s"
        >
          <div class="relative z-10 p-6 sm:p-8 lg:p-6 text-white flex flex-col flex-1">
            <div class="mt-auto">
              <h3 class="text-2xl sm:text-[26px] lg:text-2xl font-semibold mb-3 leading-snug lg:min-h-16">
                Crea un grupo de trabajo e invita a tu equipo
              </h3>

              <p class="text-base sm:text-lg lg:text-base leading-relaxed text-white/95 lg:min-h-28">
                Organizá tus proyectos en grupos colaborativos. Invitá a integrantes o visitantes mediante
                un enlace seguro y gestioná permisos fácilmente desde una misma plataforma.
              </p>
            </div>
          </div>
        </div>

        <div
          :class="[
            'featuresTwo relative rounded-3xl shadow-md text-center overflow-hidden min-h-120 flex flex-col opacity-0',
            isVisible && 'animate-fade-up'
          ]"
          style="animation-delay: 0.25s"
        >
          <div class="relative z-10 p-6 sm:p-8 lg:p-6 text-white flex flex-col flex-1">
            <div class="mt-auto">
              <h3 class="text-2xl sm:text-[26px] lg:text-2xl font-semibold mb-3 leading-snug lg:min-h-16">
                Realizá llamadas con tu equipo
              </h3>

              <p class="text-base sm:text-lg lg:text-base leading-relaxed text-white/95 lg:min-h-28">
                Conectate en tiempo real con tu grupo sin depender de múltiples aplicaciones.
                AntBC integra videollamadas y reuniones virtuales de forma fluida y segura.
              </p>
            </div>
          </div>
        </div>

        <div
          :class="[
            'featuresThree relative rounded-3xl shadow-md text-center overflow-hidden min-h-120 flex flex-col opacity-0',
            isVisible && 'animate-fade-up'
          ]"
          style="animation-delay: 0.4s"
        >
          <div class="relative z-10 p-6 sm:p-8 lg:p-6 text-white flex flex-col flex-1">
            <div class="mt-auto">
              <h3 class="text-2xl sm:text-[26px] lg:text-2xl font-semibold mb-3 leading-snug lg:min-h-16">
                Chateá con tu equipo y usá el ChatBot
              </h3>

              <p class="text-base sm:text-lg lg:text-base leading-relaxed text-white/95 lg:min-h-28">
                Comunicá ideas, compartí archivos y pedile al asistente integrado que te ayude
                con tareas, redacción o brainstorming sin salir de AntBC.
              </p>
            </div>
          </div>
        </div>

      </div>

      <div
        :class="[
          'max-w-3xl mx-auto text-center flex flex-col items-center opacity-0',
          isVisible && 'animate-fade-up-soft'
        ]"
        style="animation-delay: 0.5s"
      >
        <h4 class="text-color text-2xl sm:text-3xl font-bold mb-4">
          ¡Unite para conocer más funciones!
        </h4>

        <p class="text-gray-600 text-lg md:text-xl leading-relaxed max-w-xl mb-8">
          Descubrí cómo AntBC puede ayudarte a organizar tus proyectos, comunicarte mejor y avanzar en equipo.
        </p>

        <div>
          <router-link
            to="/register"
            class="inline-flex items-center justify-center px-5 py-3 rounded-2xl font-semibold transition-all duration-300 ease-in-out btn-primary"
          >
            Probar gratis
          </router-link>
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

  if (sectionRef.value) {
    observer.observe(sectionRef.value);
  }
});

onUnmounted(() => {
  if (observer) observer.disconnect();
});
</script>

<style scoped>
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

@keyframes fadeUpSoft {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-up {
  animation: fadeUp 0.8s ease-out forwards;
}

.animate-fade-up-soft {
  animation: fadeUpSoft 1s ease-out forwards;
}
</style>