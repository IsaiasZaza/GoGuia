import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = ["token", "user", "tempoSessao", "expiredSessionMessage"] as const;

const cache: Record<string, string> = {};
const listeners = new Set<() => void>();

export function onSessionChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  listeners.forEach((listener) => listener());
}

export async function hydrateSession() {
  const pairs = await AsyncStorage.multiGet([...KEYS]);
  for (const [key, value] of pairs) {
    if (value != null) cache[key] = value;
    else delete cache[key];
  }
  emit();
}

export const storage = {
  getItem(key: string) {
    return cache[key] ?? null;
  },
  setItem(key: string, value: string) {
    cache[key] = value;
    void AsyncStorage.setItem(key, value);
    emit();
  },
  removeItem(key: string) {
    delete cache[key];
    void AsyncStorage.removeItem(key);
    emit();
  },
};
