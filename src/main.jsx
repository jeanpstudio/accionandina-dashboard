/**
 * PUNTO DE ENTRADA (Entry Point): main.jsx
 * ---------------------------------------
 * Este es el archivo raíz que inicializa la aplicación React en el DOM.
 * 
 * ARQUITECTURA DE PROVEEDORES:
 * 1. <StrictMode>: Ayuda a identificar problemas potenciales en el desarrollo.
 * 2. <BrowserRouter>: Habilita el sistema de navegación (React Router).
 * 3. <AuthProvider>: Comparte el usuario y el estado de autenticación.
 * 4. <LayoutProvider>: Comparte preferencias visuales y responsividad.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";

// Los proveedores globales comparten autenticación y preferencias de interfaz
// con cualquier pantalla, sin tener que pasar esos datos entre componentes.
import { AuthProvider } from "./context/AuthContext.jsx";
import { LayoutProvider } from "./context/LayoutContext.jsx";

// Se monta la aplicación dentro del elemento #root definido en index.html.
// StrictMode ayuda a detectar efectos secundarios durante el desarrollo;
// BrowserRouter habilita la navegación por URL de React Router.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      {/* AuthProvider y LayoutProvider envuelven todas las rutas de la app. */}
      <AuthProvider>
        <LayoutProvider>
          <App />
        </LayoutProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
