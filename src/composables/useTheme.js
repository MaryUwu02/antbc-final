import { ref } from 'vue';

const isDark = ref(false);

function updateTheme() {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('dark');
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('theme');
  }
}

updateTheme();

export function useTheme() {
  const toggleTheme = () => {
    isDark.value = false;
    updateTheme();
  };

  const setTheme = () => {
    isDark.value = false;
    updateTheme();
  };

  return {
    isDark,
    toggleTheme,
    setTheme
  };
}