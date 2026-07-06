import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { esAdmin } from "../utils/roles";

function Especialidades() {
  const { user } = useAuth();
  const toast = useToast();
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nombre: "", descripcion: "" });
  const [error, setError] = useState("");

  const isAdmin = esAdmin(user?.rol);

  const cargar = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/especialidades");
      setEspecialidades(data);
    } catch (e) {
      setError("No se pudieron cargar las especialidades.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await api.put(`/api/especialidades/${editing.id}`, form);
        toast.success("Especialidad actualizada");
      } else {
        await api.post("/api/especialidades", form);
        toast.success("Especialidad creada");
      }
      setForm({ nombre: "", descripcion: "" });
      setEditing(null);
      setShowForm(false);
      cargar();
    } catch (e) {
      setError(
        e.response?.data?.message || "Error al guardar la especialidad."
      );
    }
  };

  const handleEditar = (esp) => {
    setEditing(esp);
    setForm({ nombre: esp.nombre, descripcion: esp.descripcion || "" });
    setShowForm(true);
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Eliminar esta especialidad?")) return;
    try {
      await api.delete(`/api/especialidades/${id}`);
      toast.success("Especialidad eliminada");
      cargar();
    } catch (e) {
      toast.error(
        e.response?.data?.message ||
          "No se puede eliminar: hay doctores asociados."
      );
    }
  };

  const cancelar = () => {
    setEditing(null);
    setForm({ nombre: "", descripcion: "" });
    setShowForm(false);
  };

  if (loading) {
    return <h4 className="text-center mt-4">Cargando especialidades...</h4>;
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Especialidades Médicas</h2>
        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancelar" : "Nueva Especialidad"}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && isAdmin && (
        <div className="card p-4 shadow-sm mb-4">
          <h5>{editing ? "Editar Especialidad" : "Nueva Especialidad"}</h5>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input
                className="form-control"
                value={form.nombre}
                onChange={(e) =>
                  setForm({ ...form, nombre: e.target.value })
                }
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Descripción</label>
              <textarea
                className="form-control"
                rows="2"
                value={form.descripcion}
                onChange={(e) =>
                  setForm({ ...form, descripcion: e.target.value })
                }
              />
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-success" type="submit">
                {editing ? "Actualizar" : "Crear"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelar}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="row g-3">
        {especialidades.length === 0 && (
          <p className="text-muted text-center">No hay especialidades registradas.</p>
        )}
        {especialidades.map((esp) => (
          <div key={esp.id} className="col-md-6 col-lg-4">
            <div className="card shadow-sm p-3 h-100">
              <h5>{esp.nombre}</h5>
              <p className="text-muted mb-2">
                {esp.descripcion || "Sin descripción."}
              </p>
              {isAdmin && (
                <div className="d-flex gap-2 mt-auto">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleEditar(esp)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleEliminar(esp.id)}
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Especialidades;
