/**
 * PROVEEDOR: AuthContext (Motor de Sesión Global)
 * ----------------------------------------------
 * Gestiona el ciclo de vida de la autenticación en toda la aplicación.
 * 
 * FUNCIONALIDADES MOTOR:
 * 1. PERSISTENCIA: Recupera la sesión activa de Supabase al hidratar la app.
 * 2. REAL-TIME AUTH: Implementa un 'onAuthStateChange' para reaccionar 
 *    instantáneamente a inicios/cierres de sesión sin recargar.
 * 3. ABSTRACCIÓN: Expone el hook 'useAuth' para simplificar el acceso 
 *    al objeto 'user' y métodos de salida.
 */
// React aporta el contexto compartido y el estado/efecto para observar la sesión.
import { createContext, useContext, useEffect, useState } from "react";
// Cliente único usado para recuperar, observar y cerrar la sesión de Supabase.
import { supabase } from "../app/supabase";

// Contexto interno al proveedor; las pantallas lo consumen mediante useAuth().
const AuthContext = createContext();

// Envuelve la app y mantiene sincronizado al usuario autenticado.
export const AuthProvider = ({ children }) => {
  // `null` representa una sesión anónima; el objeto viene de Supabase Auth.
  const [user, setUser] = useState(null);
  // Evita decidir qué interfaz mostrar antes de restaurar la sesión persistida.
  const [loading, setLoading] = useState(true);

  // La consulta inicial restaura una sesión tras recargar; la suscripción
  // mantiene el estado al día durante los inicios y cierres posteriores.
  useEffect(() => {
    // A. Recupera la sesión persistida en el navegador.
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      // Si no hay sesión, `user` vuelve a null y la app muestra el acceso.
      setUser(session?.user ?? null);
      setLoading(false);
    };

    checkSession();

    // B. Escucha cambios posteriores y refleja el usuario en el estado global.
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log("Evento de Auth:", event); // Facilita depurar transiciones de sesión.
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Retira el listener al desmontar el proveedor para evitar suscripciones duplicadas.
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Solicita el cierre en Supabase; el listener actualizará `user` al recibirlo.
  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // API pública que los consumidores pueden leer desde el contexto.
  const value = {
    user,
    signOut,
    loading,
  };

  // Mantiene fuera del árbol visible las pantallas privadas mientras se resuelve
  // la sesión inicial, evitando un parpadeo de contenido no autenticado.
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Hook de conveniencia para que los componentes lean la API de AuthContext.
export const useAuth = () => {
  return useContext(AuthContext);
};
