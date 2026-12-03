<template>
  <div class="flex min-h-screen w-full overflow-x-hidden bg-[#f5f3ef]">
    <NavMobile />

    <main class="flex-1 min-w-0 px-3 sm:px-5 md:p-6 pt-20 pb-24 md:pt-6 md:pb-6 flex flex-col">
      <div
        class="w-full flex-1 lg:h-[calc(100vh-48px)]
        bg-white border border-[#e5dfd4]
        rounded-2xl md:rounded-[24px] overflow-hidden
        flex flex-col lg:flex-row shadow-xs"
      >
        <!-- Panel principal del temporizador (con soporte swipe en mobile/tablet) -->
        <div
          @touchstart.passive="onTouchStart"
          @touchend.passive="onTouchEnd"
          class="relative flex-1 min-w-0 p-4 sm:p-6 md:p-9 flex flex-col
          justify-between lg:justify-center select-none touch-pan-y"
          :class="showTasks ? 'border-b lg:border-b-0 lg:border-r border-[#eee8dc]' : ''"
        >
          <!-- Barra superior dentro de la tarjeta: Botón volver + Título centrado -->
          <div class="w-full flex items-center justify-between mb-4 sm:mb-6 lg:mb-0">
            <div class="relative group lg:absolute lg:top-7 lg:left-7 z-10">
              <button
                type="button"
                @click="goBackToGroup"
                aria-label="Volver al grupo"
                class="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-xl border border-[#e5dfd4]
                bg-white text-[#8e867b] hover:text-[#4d4741]
                hover:bg-[#faf8f3] flex items-center justify-center
                transition-all duration-300"
              >
                <i class="fa-solid fa-arrow-left text-xs sm:text-sm"></i>
              </button>

              <span
                class="hidden lg:block absolute left-full top-1/2 -translate-y-1/2 ml-3
                px-3 py-1.5 rounded-lg bg-black
                text-white text-sm opacity-0 group-hover:opacity-100
                pointer-events-none transition-all duration-200
                whitespace-nowrap z-50 shadow-md"
              >
                Volver al grupo
              </span>
            </div>

            <h2
              class="lg:hidden font-['Outfit'] text-base sm:text-lg tracking-[0.18em]
              text-[#2d2926] font-medium uppercase"
            >
              Pomodoro
            </h2>

            <!-- Espaciador simétrico en mobile/tablet para centrar el título -->
            <div class="w-9 sm:w-10 lg:hidden" aria-hidden="true"></div>
          </div>

          <!-- Contenido central -->
          <div class="w-full max-w-2xl mx-auto my-auto">
            <div class="hidden lg:block text-center mb-6">
              <h2
                class="font-['Outfit'] text-lg tracking-[0.2em]
                text-[#2d2926] uppercase"
              >
                Pomodoro
              </h2>
            </div>

            <!-- Selector de modos compacto y responsive -->
            <div
              class="grid grid-cols-3 items-center
              max-w-md sm:max-w-lg w-full mx-auto gap-1 p-1 sm:p-1.5
              bg-[#f5f1e9] rounded-xl sm:rounded-2xl mb-5 sm:mb-8"
            >
              <button
                type="button"
                @click="changeMode('focus')"
                class="px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm
                truncate transition-all duration-300"
                :class="mode === 'focus'
                  ? 'bg-white text-[#2d2926] shadow-xs font-semibold'
                  : 'text-[#958d82] hover:text-[#4d4741]'"
              >
                Concentración
              </button>

              <button
                type="button"
                @click="changeMode('short')"
                class="px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm
                truncate transition-all duration-300"
                :class="mode === 'short'
                  ? 'bg-white text-[#2d2926] shadow-xs font-semibold'
                  : 'text-[#958d82] hover:text-[#4d4741]'"
              >
                <span class="sm:hidden">Corto</span>
                <span class="hidden sm:inline">Descanso corto</span>
              </button>

              <button
                type="button"
                @click="changeMode('long')"
                class="px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm
                truncate transition-all duration-300"
                :class="mode === 'long'
                  ? 'bg-white text-[#2d2926] shadow-xs font-semibold'
                  : 'text-[#958d82] hover:text-[#4d4741]'"
              >
                <span class="sm:hidden">Largo</span>
                <span class="hidden sm:inline">Descanso largo</span>
              </button>
            </div>

            <!-- Reloj -->
            <div class="flex items-center justify-center py-3 sm:py-6 md:py-8">
              <div
                class="font-['Outfit'] text-6xl sm:text-7xl md:text-8xl
                font-medium tracking-tight text-[#292522] tabular-nums"
              >
                {{ formattedTime }}
              </div>
            </div>

            <!-- Botones de control compactos -->
            <div class="flex justify-center items-center gap-2.5 sm:gap-3 mt-4 sm:mt-7">
              <div class="relative group">
                <button
                  type="button"
                  @click="resetTimer"
                  aria-label="Reiniciar"
                  class="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl border border-[#e5dfd4]
                  bg-white text-[#8e867b] hover:text-[#4d4741]
                  hover:bg-[#faf8f3] flex items-center justify-center
                  transition-all duration-300"
                >
                  <i class="fa-solid fa-rotate-left text-xs sm:text-sm"></i>
                </button>

                <span
                  class="hidden lg:block absolute top-full left-1/2 -translate-x-1/2 mt-3
                  px-3 py-1.5 rounded-lg bg-black
                  text-white text-sm opacity-0 group-hover:opacity-100
                  pointer-events-none transition-all duration-200
                  whitespace-nowrap z-50 shadow-md"
                >
                  Reiniciar
                </span>
              </div>

              <button
                type="button"
                @click="toggleTimer"
                class="h-10 sm:h-11 md:h-12 px-5 sm:px-7 rounded-xl btn-primary text-white
                text-sm sm:text-base font-semibold shadow-xs hover:shadow-md
                hover:-translate-y-[1px] active:translate-y-0
                transition-all duration-300 flex items-center justify-center"
              >
                <i
                  class="fa-solid mr-2 text-xs sm:text-sm"
                  :class="isRunning ? 'fa-pause' : 'fa-play'"
                ></i>
                {{ isRunning ? "Pausar" : "Empezar" }}
              </button>

              <div class="relative group">
                <button
                  type="button"
                  @click="showTasks = !showTasks"
                  aria-label="Tareas"
                  class="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl border
                  flex items-center justify-center transition-all duration-300"
                  :class="showTasks
                    ? 'border-[#F79C05] bg-[#FFF8EB] text-[#E3562B]'
                    : 'border-[#e5dfd4] bg-white text-[#8e867b] hover:bg-[#faf8f3] hover:text-[#4d4741]'"
                >
                  <i class="fa-solid fa-list-check text-xs sm:text-sm"></i>
                </button>

                <span
                  class="hidden lg:block absolute top-full left-1/2 -translate-x-1/2 mt-3
                  px-3 py-1.5 rounded-lg bg-black
                  text-white text-sm opacity-0 group-hover:opacity-100
                  pointer-events-none transition-all duration-200
                  whitespace-nowrap z-50 shadow-md"
                >
                  Tareas
                </span>
              </div>
            </div>

            <!-- Indicadores de modo + ayuda gestual en mobile/tablet -->
            <div class="flex flex-col items-center gap-2 mt-5 sm:mt-6">
              <div class="flex justify-center items-center gap-2">
                <button
                  type="button"
                  aria-label="Modo concentración"
                  @click="changeMode('focus')"
                  class="w-2 h-2 rounded-full transition-all duration-300"
                  :class="mode === 'focus'
                    ? 'bg-[#F79C05] scale-125'
                    : 'bg-[#d8d2c8]'"
                ></button>

                <button
                  type="button"
                  aria-label="Modo descanso corto"
                  @click="changeMode('short')"
                  class="w-2 h-2 rounded-full transition-all duration-300"
                  :class="mode === 'short'
                    ? 'bg-[#F79C05] scale-125'
                    : 'bg-[#d8d2c8]'"
                ></button>

                <button
                  type="button"
                  aria-label="Modo descanso largo"
                  @click="changeMode('long')"
                  class="w-2 h-2 rounded-full transition-all duration-300"
                  :class="mode === 'long'
                    ? 'bg-[#F79C05] scale-125'
                    : 'bg-[#d8d2c8]'"
                ></button>
              </div>

              <p class="lg:hidden text-[11px] text-[#a39b90]">
                Deslizá a los lados para cambiar de modo
              </p>
            </div>
          </div>
        </div>

        <!-- Panel lateral/inferior de tareas -->
        <Transition name="tasks">
          <PomodoroTasks
            v-if="showTasks"
            :group-id="props.id"
            class="w-full lg:w-[380px] lg:shrink-0"
            @close="showTasks = false"
          />
        </Transition>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import NavMobile from "./mobile/NavMobile.vue";
import PomodoroTasks from "./PomodoroTasks.vue";

const props = defineProps({
  id: {
    type: String,
    required: true
  }
});

const router = useRouter();
const route = useRoute();

function goBackToGroup() {
  const groupId = props.id || route.params.id;
  if (groupId) {
    router.push(`/group/${groupId}`);
  } else {
    router.back();
  }
}

const modeOrder = ["focus", "short", "long"];

const modes = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60
};

const mode = ref("focus");
const timeLeft = ref(modes.focus);
const isRunning = ref(false);
const showTasks = ref(false);

let timer = null;

// Gestos táctiles (swipe izquierda / derecha en mobile y tablet)
let touchStartX = 0;
let touchStartY = 0;

function onTouchStart(e) {
  const touch = e.changedTouches?.[0];
  if (!touch) return;
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}

function onTouchEnd(e) {
  const touch = e.changedTouches?.[0];
  if (!touch) return;

  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;

  // Ignorar si el desplazamiento fue mayormente vertical o muy corto
  if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) {
    return;
  }

  const currentIndex = modeOrder.indexOf(mode.value);
  if (deltaX < 0) {
    // Deslizó hacia la izquierda -> siguiente modo
    const nextIndex = (currentIndex + 1) % modeOrder.length;
    changeMode(modeOrder[nextIndex]);
  } else {
    // Deslizó hacia la derecha -> modo anterior
    const prevIndex = (currentIndex - 1 + modeOrder.length) % modeOrder.length;
    changeMode(modeOrder[prevIndex]);
  }
}

const formattedTime = computed(() => {
  const minutes = Math.floor(timeLeft.value / 60);
  const seconds = timeLeft.value % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

function toggleTimer() {
  if (isRunning.value) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  isRunning.value = true;

  timer = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
    } else {
      nextMode();
    }
  }, 1000);
}

function pauseTimer() {
  isRunning.value = false;
  clearInterval(timer);
  timer = null;
}

function resetTimer() {
  pauseTimer();
  timeLeft.value = modes[mode.value];
}

function changeMode(newMode) {
  pauseTimer();
  mode.value = newMode;
  timeLeft.value = modes[newMode];
}

function nextMode() {
  pauseTimer();

  if (mode.value === "focus") {
    mode.value = "short";
  } else {
    mode.value = "focus";
  }

  timeLeft.value = modes[mode.value];
}

onUnmounted(() => {
  clearInterval(timer);
});
</script>

<style scoped>
.tasks-enter-active,
.tasks-leave-active {
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.25s ease;
}

.tasks-enter-from,
.tasks-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

@media (min-width: 1024px) {
  .tasks-enter-from,
  .tasks-leave-to {
    opacity: 0;
    transform: translateX(40px);
  }
}
</style>