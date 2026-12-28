import { createContext, useContext, useState, useEffect } from "react";

// Comparte preferencias visuales y controles del menú entre layout y pantallas.
const LayoutContext = createContext(null);

// Pasos del menú de zoom, valor inicial y claves de persistencia del navegador.
const SCALE_STEPS = [85, 92, 100, 110, 120, 130];
const DEFAULT_SCALE = 100;
const STORAGE_KEY_SCALE = "aa_dashboard_text_scale";
const STORAGE_KEY_SIDEBAR = "aa_dashboard_sidebar_collapsed";

export function LayoutProvider({ children }) {
  // Inicializa el zoom desde la preferencia del usuario, si el valor es válido.
  const [textScale, setTextScaleState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SCALE);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 75 && parsed <= 150) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_SCALE;
  });

  // Aplicar el porcentaje en el elemento raíz afecta a las medidas basadas en rem
  // y persiste el cambio para la siguiente visita.
  useEffect(() => {
    try {
      document.documentElement.style.fontSize = `${textScale}%`;
      document.documentElement.setAttribute("data-text-scale", String(textScale));
      localStorage.setItem(STORAGE_KEY_SCALE, String(textScale));
    } catch (err) {
      console.error("Error setting text scale:", err);
    }
  }, [textScale]);

  // El zoom incremental salta entre los presets y limita el fallback a 140%.
  const zoomIn = () => {
    setTextScaleState((prev) => {
      const next = SCALE_STEPS.find((s) => s > prev);
      return next !== undefined ? next : Math.min(prev + 10, 140);
    });
  };

  // Reducir recorre los presets de mayor a menor antes de usar el decremento final.
  const zoomOut = () => {
    setTextScaleState((prev) => {
      const reversed = [...SCALE_STEPS].reverse();
      const prevStep = reversed.find((s) => s < prev);
      return prevStep !== undefined ? prevStep : Math.max(prev - 10, 80);
    });
  };

  // El restablecimiento vuelve exactamente al tamaño base de 100%.
  const resetZoom = () => {
    setTextScaleState(DEFAULT_SCALE);
  };

  // Permite seleccionar un porcentaje libre, limitado al rango admitido por la UI.
  const setTextScale = (val) => {
    const clamped = Math.max(75, Math.min(150, val));
    setTextScaleState(clamped);
  };

  // Detecta orientación y ancho iniciales para decidir si el menú será drawer.
  const [isPortrait, setIsPortrait] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(orientation: portrait)").matches ||
      window.innerHeight > window.innerWidth
    );
  });

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 1024;
  });

  // En escritorio horizontal se conserva si el usuario fijó el menú como colapsado.
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_SIDEBAR) === "true";
    } catch {
      return false;
    }
  });

  // Estado temporal del drawer; no se persiste porque depende de la pantalla actual.
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Reevalúa el tamaño al redimensionar o girar el dispositivo y cierra el drawer
  // al entrar en modo móvil/vertical para evitar que tape el contenido.
  useEffect(() => {
    const checkOrientation = () => {
      const portraitQuery = window.matchMedia("(orientation: portrait)").matches;
      const isTall = window.innerHeight > window.innerWidth;
      const portraitNow = portraitQuery || isTall;
      setIsPortrait(portraitNow);
      setIsMobile(window.innerWidth < 1024);

      // Si entra en modo vertical o móvil, asegurar que el sidebar fijo se oculte
      if (portraitNow || window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  // Controles del drawer: alternar, cerrar explícitamente o abrirlo.
  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  // Alterna la preferencia de escritorio y la guarda para la siguiente visita.
  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_SIDEBAR, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // En modo vertical o móvil, el sidebar se comporta como un panel superpuesto.
  const isDrawerMode = isPortrait || isMobile;

  // Solo queda fijado al costado en escritorio horizontal y si no está colapsado.
  const isSidebarPinned = !isDrawerMode && !isSidebarCollapsed;

  // Publica valores derivados y acciones para que los consumidores no dupliquen
  // el cálculo de responsividad ni la lógica de persistencia.
  return (
    <LayoutContext.Provider
      value={{
        // Text zoom
        textScale,
        zoomIn,
        zoomOut,
        resetZoom,
        setTextScale,
        SCALE_STEPS,
        // Responsive orientation
        isPortrait,
        isMobile,
        isDrawerMode,
        isSidebarPinned,
        // Sidebar controls
        isSidebarOpen,
        isSidebarCollapsed,
        toggleSidebar,
        closeSidebar,
        openSidebar,
        toggleSidebarCollapsed,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  const context = useContext(LayoutContext);
  // Este hook solo tiene sentido bajo el proveedor; el error identifica usos inválidos.
  if (!context) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
}
