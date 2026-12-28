/**
 * NÚCLEO DE LA APLICACIÓN: App.jsx
 * --------------------------------
 * Este componente orquestador gestiona el enrutamiento principal (Routing)
 * y la lógica de protección de rutas basada en el contexto de autenticación.
 * 
 * ESTRUCTURA DE RUTAS:
 * - Públicas: /login (redirige si ya hay sesión).
 * - Privadas: Envueltas en <MainLayout /> para persistencia de la interfaz.
 */
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./features/auth/Login";
import MainLayout from "./layouts/MainLayout";
import Supervision from "./features/supervision/Supervision";
import ReportForm from "./features/supervision/ReportForm";
import History from "./features/supervision/History";
import ProjectForm from "./features/supervision/ProjectForm";
import PartnerForm from "./features/supervision/PartnerForm";
import GlobalReport from "./features/supervision/GlobalReport";
import AdminDashboard from "./features/admin/AdminDashboard";
import VideosDashboard from "./features/videos/VideosDashboard";
import HomeDashboard from "./features/dashboard/HomeDashboard";
import MailingBuilder from "./features/mailing/MailingBuilder";
import Prensa from "./features/prensa/Prensa";
import UserAdmin from "./features/admin/UserAdmin";
import PartnerStories from "./features/stories/PartnerStories";
import CampaignsDashboard from "./features/campaigns/CampaignsDashboard";

export default function App() {
  // El contexto de autenticación decide qué grupo de rutas se puede mostrar.
  const { user, loading } = useAuth();

  // No se evalúan las rutas hasta que Supabase termina de recuperar la sesión.
  if (loading) {
    return (
      <div className="h-screen w-full bg-brand flex items-center justify-center text-white">
        Cargando...
      </div>
    );
  }

  return (
    <Routes>
      {/* La pantalla de acceso solo se muestra sin sesión; con sesión vuelve al inicio. */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />

      {/* Las pantallas internas comparten MainLayout y requieren un usuario autenticado. */}
      {user ? (
        <Route element={<MainLayout />}>
          {/* Ruta raíz y panel de inicio de la aplicación. */}
          <Route
            path="/"
            element={
              <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-800">
                  Panel de Control
                </h1>
                <p className="text-gray-500">
                  Bienvenido al Hub de Comunicaciones.
                </p>
              </div>
            }
          />
          <Route index element={<HomeDashboard />} />
          {/* Supervisión: listado, captura/consulta de reportes e historial de proyectos. */}
          <Route path="/supervision" element={<Supervision />} />
          <Route
            path="/supervision/nuevo-reporte/:projectId"
            element={<ReportForm />}
          />
          <Route
            path="/supervision/editar-reporte/:projectId/:reportId"
            element={<ReportForm />}
          />
          <Route
            path="/supervision/historial/:projectId"
            element={<History />}
          />
          <Route
            path="/supervision/ver-reporte/:projectId/:reportId"
            element={<ReportForm isViewMode={true} />}
          />
          {/* Formularios de alta/edición comparten componente y obtienen sus IDs de la URL. */}
          <Route path="/new-project/:partnerId" element={<ProjectForm />} />
          <Route path="/edit-project/:projectId" element={<ProjectForm />} />
          <Route path="/new-partner" element={<PartnerForm />} />
          <Route path="/edit-partner/:partnerId" element={<PartnerForm />} />
          <Route path="/global-report" element={<GlobalReport />} />

          {/* Cada ruta conecta la URL con el componente principal de su módulo. */}
          <Route path="/campaigns" element={<CampaignsDashboard />} />
          <Route path="/videos" element={<VideosDashboard />} />
          <Route path="mailing" element={<MailingBuilder />} />
          <Route path="/prensa" element={<Prensa />} />
          <Route path="/historias" element={<PartnerStories />} />
          <Route path="/admin-users" element={<UserAdmin />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      ) : (
        // Si no hay sesión, cualquier URL privada redirige al inicio de sesión.
        <Route path="*" element={<Navigate to="/login" />} />
      )}
    </Routes>
  );
}
