/**
 * Almacén mínimo sobre localStorage para leer con useSyncExternalStore.
 * Evita setState dentro de efectos y mantiene sincronizadas las pestañas.
 * Los valores son cadenas, así que la comparación por Object.is basta.
 */
export function crearAlmacen<T extends string>(
  clave: string,
  normalizar: (crudo: string | null) => T,
) {
  const oyentes = new Set<() => void>();
  const EVENTO = `almacen:${clave}`;

  function avisar() {
    oyentes.forEach((o) => o());
  }

  return {
    leer(): T {
      try {
        return normalizar(window.localStorage.getItem(clave));
      } catch {
        // Modo privado o almacenamiento bloqueado.
        return normalizar(null);
      }
    },
    escribir(valor: T | null) {
      try {
        if (valor === null) window.localStorage.removeItem(clave);
        else window.localStorage.setItem(clave, valor);
      } catch {
        // Sin persistencia el valor no sobrevive a la recarga; se avisa igual
        // para que la interfaz reaccione durante esta sesión.
      }
      window.dispatchEvent(new Event(EVENTO));
      avisar();
    },
    suscribir(oyente: () => void) {
      oyentes.add(oyente);
      const enStorage = (e: StorageEvent) => {
        if (e.key === clave || e.key === null) oyente();
      };
      window.addEventListener("storage", enStorage);
      window.addEventListener(EVENTO, oyente);
      return () => {
        oyentes.delete(oyente);
        window.removeEventListener("storage", enStorage);
        window.removeEventListener(EVENTO, oyente);
      };
    },
  };
}
