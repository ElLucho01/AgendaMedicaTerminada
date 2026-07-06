import { useAuth } from "../../context/AuthContext";
import { useState } from "react";
import Cita from "../Cita/Cita";
import FormPaciente from "../FormPaciente/FormPaciente";
import FormMedico from "../FormMedico/FormMedico";
import FormFicha from "../FormFicha/FormFicha";
import Especialidades from "../../Paginas/Especialidades";
import { ROLES } from "../../utils/roles";

function Dashboard() {
  const { user } = useAuth();
  const [view, setView] = useState("home");

  if (!user || user.rol !== ROLES.ADMIN) {
    return (
      <div className="container mt-5 text-center">
        <h2>Acceso denegado</h2>
        <p>Esta sección es solo para administradores.</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Panel de Administración</h2>

      <div className="d-flex justify-content-center gap-2 mb-4 flex-wrap">
        <button
          className={`btn ${view === "pacientes" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setView("pacientes")}
        >
          Pacientes
        </button>
        <button
          className={`btn ${view === "doctores" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setView("doctores")}
        >
          Doctores
        </button>
        <button
          className={`btn ${view === "especialidades" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setView("especialidades")}
        >
          Especialidades
        </button>
        <button
          className={`btn ${view === "fichas" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setView("fichas")}
        >
          Fichas
        </button>
        <button
          className={`btn ${view === "citas" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setView("citas")}
        >
          Citas
        </button>
      </div>

      <div className="card p-4 shadow-sm">
        {view === "home" && (
          <div className="text-center py-4">
            <h5>Bienvenido al panel</h5>
            <p className="text-muted">
              Selecciona una opción para gestionar la agenda médica.
            </p>
          </div>
        )}
        {view === "pacientes" && <FormPaciente />}
        {view === "doctores" && <FormMedico />}
        {view === "especialidades" && <Especialidades />}
        {view === "fichas" && <FormFicha />}
        {view === "citas" && <Cita />}
      </div>
    </div>
  );
}

export default Dashboard;
