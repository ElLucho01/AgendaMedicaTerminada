import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./componentes/NavBarSup/Navbar";
import { ProtectedRoute, RoleRoute } from "./componentes/ProtectedRoute";
import PantallaLogin from "./Paginas/PantallaLogin";
import AgendarCita from "./Paginas/AgendarCita";
import Ficha from "./Paginas/FichaMedica";
import NuevaFicha from "./Paginas/NuevaFicha";
import HistorialClinico from "./Paginas/HistorialClinico";
import ListaPacientes from "./Paginas/ListaPacientes";
import ListaDoctores from "./Paginas/ListaDoctores";
import AdminDashboard from "./Paginas/AdminDashboard";
import Citas from "./Paginas/Citas";
import Especialidades from "./Paginas/Especialidades";

import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { useAuth } from "./context/AuthContext";
import { ROLES } from "./utils/roles";

const TODOS = [ROLES.ADMIN, ROLES.MEDICO, ROLES.PACIENTE];
const ADMIN_Y_MEDICO = [ROLES.ADMIN, ROLES.MEDICO];
const SOLO_ADMIN = [ROLES.ADMIN];

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <PantallaLogin />;
  if (user.rol === ROLES.ADMIN) return <Navigate to="/admin" replace />;
  if (user.rol === ROLES.MEDICO) return <Navigate to="/pacientes" replace />;
  return <Navigate to="/mis-citas" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Navbar />

          <Routes>
            <Route path="/" element={<HomeRedirect />} />

            <Route
              path="/cita"
              element={
                <ProtectedRoute>
                  <AgendarCita />
                </ProtectedRoute>
              }
            />

            <Route
              path="/citas"
              element={
                <ProtectedRoute>
                  <Citas />
                </ProtectedRoute>
              }
            />

            <Route
              path="/mis-citas"
              element={
                <RoleRoute roles={TODOS}>
                  <Citas />
                </RoleRoute>
              }
            />

            <Route
              path="/pacientes"
              element={
                <RoleRoute roles={ADMIN_Y_MEDICO}>
                  <ListaPacientes />
                </RoleRoute>
              }
            />

            <Route
              path="/doctores"
              element={
                <RoleRoute roles={TODOS}>
                  <ListaDoctores />
                </RoleRoute>
              }
            />

            <Route
              path="/especialidades"
              element={
                <RoleRoute roles={TODOS}>
                  <Especialidades />
                </RoleRoute>
              }
            />

            <Route
              path="/ficha/nueva"
              element={
                <RoleRoute roles={SOLO_ADMIN}>
                  <NuevaFicha />
                </RoleRoute>
              }
            />

            <Route
              path="/ficha/:id"
              element={
                <RoleRoute roles={TODOS}>
                  <Ficha />
                </RoleRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <RoleRoute roles={SOLO_ADMIN}>
                  <AdminDashboard />
                </RoleRoute>
              }
            />

            <Route
              path="/historial"
              element={
                <RoleRoute roles={TODOS}>
                  <HistorialClinico />
                </RoleRoute>
              }
            />

            <Route
              path="/mis-fichas"
              element={
                <RoleRoute roles={TODOS}>
                  <HistorialClinico />
                </RoleRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
