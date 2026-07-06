import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { esAdmin } from "../../utils/roles";

function Historial() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [fichas, setFichas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [formEdit, setFormEdit] = useState({});

  const isAdmin = esAdmin(user?.rol);

  const cargar = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/fichas");
      setFichas(data);
    } catch (e) {
      setError("Error al cargar las fichas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar esta ficha?")) return;
    try {
      await api.delete(`/api/fichas/${id}`);
      toast.success("Ficha eliminada");
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "No se pudo eliminar.");
    }
  };

  const iniciarEdicion = (ficha) => {
    setEditando(ficha.id);
    setFormEdit({
      diagnostico: ficha.diagnostico,
      prescripcion: ficha.prescripcion,
    });
  };

  const guardarEdicion = async () => {
    try {
      await api.put(`/api/fichas/${editando}`, formEdit);
      toast.success("Ficha actualizada");
      setEditando(null);
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "No se pudo actualizar la ficha.");
    }
  };

  if (loading) {
    return <h4 className="text-center mt-4">Cargando fichas...</h4>;
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-center">
        {isAdmin ? "Fichas Médicas" : "Mis Fichas Médicas"}
      </h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {fichas.length === 0 && (
        <p className="text-muted text-center">No hay fichas clínicas registradas.</p>
      )}

      <div className="row g-3">
        {fichas.map((ficha) => (
          <div key={ficha.id} className="col-md-6">
            <div className="card shadow-sm p-3 h-100">
              <div className="d-flex justify-content-between">
                <h5 className="mb-1">{ficha.pacienteNombre}</h5>
                <span className="text-muted small">{ficha.fechaCreacion}</span>
              </div>
              <p className="mb-1">
                <strong>Doctor:</strong> {ficha.doctorNombre}
              </p>

              {editando === ficha.id ? (
                <>
                  <label className="form-label small mb-1 mt-2">Diagnóstico</label>
                  <textarea
                    className="form-control mb-2"
                    rows="2"
                    value={formEdit.diagnostico}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, diagnostico: e.target.value })
                    }
                  />
                  <label className="form-label small mb-1">Prescripción</label>
                  <textarea
                    className="form-control mb-2"
                    rows="2"
                    value={formEdit.prescripcion}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, prescripcion: e.target.value })
                    }
                  />
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-success"
                      onClick={guardarEdicion}
                    >
                      Guardar
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => setEditando(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mb-1">
                    <strong>Diagnóstico:</strong> {ficha.diagnostico}
                  </p>
                  <p className="mb-2">
                    <strong>Prescripción:</strong> {ficha.prescripcion}
                  </p>
                  <div className="d-flex gap-2 mt-auto">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => navigate(`/ficha/${ficha.id}`)}
                    >
                      Ver detalle
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => iniciarEdicion(ficha)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => eliminar(ficha.id)}
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Historial;
