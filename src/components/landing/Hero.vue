<template>
  <section id="hero" class="bg-white">
    <div class="max-w-6xl mx-auto px-6 py-12 md:py-20">
      <div class="flex flex-col-reverse md:flex-row items-center gap-8 md:gap-12">

        <div class="w-full md:w-1/2">
          <h1
            class="font-['Outfit'] text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-extrabold tracking-tight text-gray-900 leading-[1.15] opacity-0 animate-fade-up"
          >
            Centralizá tus proyectos,
            <span class="block text-color mt-1">simplificá tu vida</span>
          </h1>

          <p
            class="font-body mt-5 text-base sm:text-lg md:text-xl font-normal text-gray-600 leading-relaxed max-w-xl opacity-0 animate-fade-up-soft [animation-delay:0.2s]"
          >
            Planificá, compartí y avanzá con AntBC. La forma más ágil de trabajar en grupo.
          </p>

          <div
            class="mt-7 flex flex-wrap items-center gap-3 sm:gap-4 opacity-0 animate-fade-up-soft [animation-delay:0.4s]"
          >
            <router-link
              to="/register"
              class="inline-flex items-center justify-center px-6 py-3 rounded-2xl font-semibold text-base transition-all duration-300 ease-in-out btn-primary"
            >
              Empezá gratis
            </router-link>

            <a
              href="#features"
              @click.prevent="scrollToFeatures"
              class="inline-flex items-center justify-center px-6 py-3 rounded-2xl font-semibold text-base transition-all duration-300 ease-in-out btn-outline-primary"
            >
              Ver demo
            </a>
          </div>
        </div>

        <div class="w-full md:w-1/2 flex justify-center">
          <div class="w-full max-w-sm sm:max-w-md flex items-center justify-center opacity-0 animate-fade-up [animation-delay:0.3s]">
            <img :src="banner" alt="Banner AntBC" class="object-contain w-full h-auto" />
          </div>
        </div>

      </div>
    </div>
  </section>

  <div class="overflow-hidden whitespace-nowrap relative bg-white py-6">
    <div class="carousel-track gap-4">
      <template v-for="i in 2" :key="i">
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Calendarios</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">ChatBots</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Tableros</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Seguimientos</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Recordatorios</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Diagramas</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Métricas</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Llamadas</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Lista de Tareas</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Notas</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Presentaciones</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Diseños</span>
        <span class="px-5 py-2 rounded-xl bg-[#F79C05] text-[#332926] font-medium">Organizaciones</span>
      </template>
    </div>
  </div>
</template>

<script setup>
import banner from '../../assets/imgs/banner-prueba.png'

function scrollToFeatures() {
  const el = document.getElementById('features')
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 96
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
}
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

@keyframes scrollInfinite {
  0% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(-50%);
  }
}

.carousel-track {
  display: flex;
  width: max-content;
  animation: scrollInfinite 25s linear infinite;
}
</style>