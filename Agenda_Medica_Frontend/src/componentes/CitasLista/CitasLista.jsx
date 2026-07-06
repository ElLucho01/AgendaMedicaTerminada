import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ROLES } from "../../utils/roles";

function CitasLista() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargar = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/citas");
      setCitas(data);
    } catch (e) {
      setError(e.response?.data?.message || "Error al cargar las citas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  // PATCH /api/citas/{id}/estado -> solo cambia el estado, sin enviar todos los campos
  const cambiarEstado = async (id, estado) => {
    try {
      await api.patch(`/api/citas/${id}/estado`, { estado });
      toast.success(`Cita ${estado.toLowerCase()}`);
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "No se pudo actualizar la cita.");
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar esta cita?")) return;
    try {
      await api.delete(`/api/citas/${id}`);
      toast.success("Cita eliminada");
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "No se pudo eliminar la cita.");
    }
  };

  const irACrearFicha = (cita) => {
    // Pasamos el id de la cita por query string para que FormFicha lo preseleccione
    navigate(`/ficha/nueva?citaId=${cita.id}`);
  };

  if (loading) {
    return <h4 className="text-center mt-4">Cargando citas...</h4>;
  }

  const isAdmin = user?.rol === ROLES.ADMIN;

  return (
    <div className="container mt-4">
      <h3 className="mb-4 text-center">Lista de Citas</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      {citas.length === 0 && (
        <p className="text-center text-muted">No hay citas registradas.</p>
      )}

      <div className="row g-3">
        {citas.map((cita) => (
          <div key={cita.id} className="col-md-6">
            <div className="card shadow-sm p-3">
              <h5 className="mb-2">
                {cita.fecha} - {cita.hora}
              </h5>
              <p className="mb-1">
                <strong>Paciente:</strong> {cita.pacienteNombre}
              </p>
              <p className="mb-1">
                <strong>Doctor:</strong> {cita.doctorNombre}
              </p>
              <p className="mb-1">
                <strong>Estado:</strong>{" "}
                <span
                  className={`badge ${
                    cita.estado === "AGENDADA"
                      ? "bg-primary"
                      : cita.estado === "ATENDIDA"
                      ? "bg-success"
                      : "bg-secondary"
                  }`}
                >
                  {cita.estado}
                </span>
              </p>
              {cita.notas && (
                <p className="mb-2 text-muted">{cita.notas}</p>
              )}

              {isAdmin && (
                <div className="d-flex gap-2 flex-wrap mt-2">
                  {cita.estado === "AGENDADA" && (
                    <>
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => cambiarEstado(cita.id, "ATENDIDA")}
                      >
                        Marcar atendida
                      </button>
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => cambiarEstado(cita.id, "CANCELADA")}
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                  {cita.estado === "ATENDIDA" && (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => irACrearFicha(cita)}
                    >
                      Crear Ficha
                    </button>
                  )}
                  {cita.estado === "CANCELADA" && (
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => cambiarEstado(cita.id, "AGENDADA")}
                    >
                      Reactivar
                    </button>
                  )}
                  <button
                    className="btn btn-sm btn-outline-danger ms-auto"
                    onClick={() => eliminar(cita.id)}
                  >
                    Eliminar
                  </button>
                </div>
              )}

              {!isAdmin && user?.rol === ROLES.PACIENTE && cita.estado === "AGENDADA" && (
                <div className="d-flex gap-2 mt-2">
                  <button
                    className="btn btn-sm btn-warning"
                    onClick={() => cambiarEstado(cita.id, "CANCELADA")}
                  >
                    Cancelar mi cita
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-4">
        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate(-1)}
        >
          Volver
        </button>
      </div>
    </div>
  );
}

export default CitasLista;
