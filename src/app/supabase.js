/**
 * Cliente compartido de Supabase para consultas, autenticación y Storage.
 * Las variables VITE_ permiten configurar cada despliegue sin fijar una URL
 * o clave en el código fuente; la clave usada en el navegador debe ser pública.
 */
import { createClient } from "@supabase/supabase-js";

// Vite sustituye estas variables durante la compilación; la cadena vacía
// permite detectar explícitamente una configuración ausente debajo.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

// La advertencia ayuda a diagnosticar la configuración; no aporta credenciales
// alternativas, así que el cliente requiere valores válidos en el entorno.
if (!supabaseUrl || !supabaseKey) {
  console.warn("⚠️ Atencion: Faltan las variables de entorno de Supabase. La conexion fallara en ejecucion.");
}

// Se exporta una sola instancia para reutilizar la misma configuración y sesión.
export const supabase = createClient(supabaseUrl, supabaseKey);
