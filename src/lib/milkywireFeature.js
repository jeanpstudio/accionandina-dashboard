/**
 * Interruptor global de la función Milkywire, guardado en el navegador.
 * Si no hay preferencia guardada, se mantiene activada para conservar el
 * comportamiento previo de Supervisión.
 */
export const MILKYWIRE_FEATURE_STORAGE_KEY = "aa_supervision_milkywire_enabled";

export function readMilkywireFeatureEnabled() {
  // El acceso al navegador puede no existir durante renderizado del servidor.
  if (typeof window === "undefined") return true;
  try {
    const v = window.localStorage.getItem(MILKYWIRE_FEATURE_STORAGE_KEY);
    // Si aún no hay preferencia, conserva el valor activado por defecto.
    if (v === null) return true;
    return v === "true";
  } catch {
    // Si el navegador bloquea localStorage, usa el estado compatible por defecto.
    return true;
  }
}

export function writeMilkywireFeatureEnabled(enabled) {
  try {
    // localStorage guarda texto, así que el booleano se serializa explícitamente.
    window.localStorage.setItem(
      MILKYWIRE_FEATURE_STORAGE_KEY,
      enabled ? "true" : "false",
    );
    // El evento personalizado actualiza consumidores de esta pestaña; `storage`
    // permite a otras pestañas del mismo origen reaccionar al cambio.
    window.dispatchEvent(
      new CustomEvent("aa-milkywire-feature-changed", { detail: { enabled } }),
    );
  } catch {
    // La preferencia es auxiliar: el fallo de almacenamiento no detiene la interfaz.
    /* ignore */
  }
}

/** Suscribe cambios locales y de otras pestañas; devuelve una función de limpieza. */
export function subscribeMilkywireFeatureEnabled(onChange) {
  // En entornos sin navegador no hay eventos que escuchar.
  if (typeof window === "undefined") return () => {};
  // Vuelve a leer el valor persistido para enviar a cada consumidor el estado actual.
  const handler = () => onChange(readMilkywireFeatureEnabled());
  const onStorage = (e) => {
    if (e.key === MILKYWIRE_FEATURE_STORAGE_KEY) handler();
  };
  window.addEventListener("aa-milkywire-feature-changed", handler);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("aa-milkywire-feature-changed", handler);
    window.removeEventListener("storage", onStorage);
  };
}
