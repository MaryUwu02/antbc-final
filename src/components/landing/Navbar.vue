<template>
  <header class="w-full">
    <nav
      :class="[
        'fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-8 py-2 transition-all duration-300',
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-md'
          : 'bg-white shadow-sm'
      ]"
      aria-label="Barra de navegación"
    >
      <div @click="scrollToSection('hero')" class="cursor-pointer shrink-0">
        <img
          src="../../assets/imgs/logo-2-negro.png"
          alt="AntBC logo"
          class="w-20 h-20 object-contain"
        />
      </div>

      <h1 class="text-xl font-bold invisible">AntBC</h1>

      <button
        @click="isOpen = !isOpen"
        class="md:hidden text-2xl focus:outline-none p-2"
        aria-label="Abrir menú"
      >
        <svg
          v-if="!isOpen"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          class="w-7 h-7"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>

        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          class="w-7 h-7"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

      <div
        :class="[
          'flex flex-col md:flex-row md:items-center md:gap-6 absolute md:static top-full left-0 w-full md:w-auto bg-white md:bg-transparent shadow-md md:shadow-none transition-all duration-300 p-4 md:p-0 border-t md:border-t-0 border-gray-100',
          isOpen
            ? 'opacity-100 visible translate-y-0'
            : 'opacity-0 invisible -translate-y-2 md:translate-y-0 md:opacity-100 md:visible'
        ]"
      >
        <ul class="flex flex-col md:flex-row text-lg md:text-base text-gray-700">
          <li>
            <a
              href="#hero"
              @click.prevent="scrollToSection('hero')"
              class="block px-4 py-2 menu-link hover:font-bold transition-all duration-300 ease-in-out font-normal"
            >
              Inicio
            </a>
          </li>
          <li>
            <a
              href="#features"
              @click.prevent="scrollToSection('features')"
              class="block px-4 py-2 menu-link hover:font-bold transition-all duration-300 ease-in-out font-normal"
            >
              Funciones
            </a>
          </li>
          <li>
            <a
              href="#plans"
              @click.prevent="scrollToSection('plans')"
              class="block px-4 py-2 menu-link hover:font-bold transition-all duration-300 ease-in-out font-normal"
            >
              Planes
            </a>
          </li>
          <li>
            <a
              href="#faq"
              @click.prevent="scrollToSection('faq')"
              class="block px-4 py-2 menu-link hover:font-bold transition-all duration-300 ease-in-out font-normal"
            >
              Preguntas Frecuentes
            </a>
          </li>
        </ul>

        <button
          type="button"
          @click="scrollToSection('plans')"
          class="inline-flex items-center justify-center self-center md:self-auto px-5 py-3 rounded-2xl font-semibold focus:outline-none transition-all duration-300 ease-in-out btn-primary mt-3 md:mt-0"
        >
          Descargar
        </button>
      </div>
    </nav>

    <div class="h-24"></div>
  </header>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const isOpen = ref(false)
const isScrolled = ref(false)

const NAVBAR_OFFSET = 96

function handleScroll() {
  isScrolled.value = window.scrollY > 10
}

function smoothScrollToElement(id) {
  const targetElement = document.getElementById(id)
  if (!targetElement) return

  const elementTop = targetElement.getBoundingClientRect().top + window.scrollY
  window.scrollTo({
    top: Math.max(0, elementTop - NAVBAR_OFFSET),
    behavior: 'smooth'
  })
}

async function scrollToSection(id) {
  isOpen.value = false

  if (route.path !== '/') {
    await router.push('/')
    await nextTick()
    setTimeout(() => {
      smoothScrollToElement(id)
    }, 150)
  } else {
    smoothScrollToElement(id)
  }
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>