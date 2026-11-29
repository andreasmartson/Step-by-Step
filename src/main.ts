import '@fontsource-variable/inter';
import '@fontsource-variable/lexend';
import './styles.css';
import { ProgressService, type StorageLike } from './services/progressService';
import { App } from './ui/app';

/** localStorage võib mõnes brauseris (nt privaatrežiim) puududa – siis hoiame andmeid mälus. */
const getStorage = (): StorageLike => {
  try {
    const testKey = '__test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    const memory = new Map<string, string>();
    return {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => void memory.set(key, value),
      removeItem: (key) => void memory.delete(key),
    };
  }
};

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('#app element puudub');

const app = new App(root, new ProgressService(getStorage()));
app.showHome();
