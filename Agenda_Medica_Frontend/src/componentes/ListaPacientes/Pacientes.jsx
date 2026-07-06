import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { esAdmin } from "../../utils/roles";
import { formatearRut, mensajeErrorRut, esRutValido } from "../../utils/rut";

function Pacientes() {
  const { user } = useAuth();
  const toast = useToast();
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [formEdit, setFormEdit] = useState({});
  const [rutError, setRutError] = useState("");

  const isAdmin = esAdmin(user?.rol);

  const cargar = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/pacientes");
      setPacientes(data);
    } catch (e) {
      setError("Error al cargar los pacientes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar este paciente?")) return;
    try {
      await api.delete(`/api/pacientes/${id}`);
      toast.success("Paciente eliminado");
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "No se pudo eliminar.");
    }
  };

  const iniciarEdicion = (p) => {
    setEditando(p.id);
    setFormEdit({
      nombreCompleto: p.nombreCompleto,
      rut: p.rut,
      telefono: p.telefono || "",
      fechaNacimiento: p.fechaNacimiento,
    });
    setRutError("");
  };

  const cancelarEdicion = () => {
    setEditando(null);
    setRutError("");
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setFormEdit({ ...formEdit, [name]: value });
    if (name === "rut") {
      setRutError(mensajeErrorRut(value));
    }
  };

  const handleRutBlur = () => {
    if (formEdit.rut && esRutValido(formEdit.rut)) {
      setFormEdit({ ...formEdit, rut: formatearRut(formEdit.rut) });
      setRutError("");
    }
  };

  const guardarEdicion = async () => {
    const rutMsg = mensajeErrorRut(formEdit.rut);
    if (rutMsg) {
      setRutError(rutMsg);
      return;
    }

    try {
      const payload = {
        ...formEdit,
        rut: formatearRut(formEdit.rut),
      };
      await api.put(`/api/pacientes/${editando}`, payload);
      toast.success("Paciente actualizado");
      setEditando(null);
      setRutError("");
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "Error al actualizar.");
    }
  };

  if (loading) {
    return <h4 className="text-center mt-4">Cargando pacientes...</h4>;
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-center">Listado de Pacientes</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {pacientes.length === 0 && (
        <p className="text-muted text-center">No hay pacientes registrados.</p>
      )}

      <div className="row g-3">
        {pacientes.map((p) => (
          <div key={p.id} className="col-md-6">
            <div className="card shadow-sm p-3">
              {editando === p.id ? (
                <>
                  <label className="form-label small mb-1">Nombre completo</label>
                  <input
                    className="form-control mb-2"
                    name="nombreCompleto"
                    value={formEdit.nombreCompleto}
                    onChange={handleEditChange}
                  />

                  <label className="form-label small mb-1">RUT</label>
                  <input
                    className={`form-control mb-1 ${rutError ? "is-invalid" : ""}`}
                    name="rut"
                    value={formEdit.rut}
                    onChange={handleEditChange}
                    onBlur={handleRutBlur}
                    placeholder="12.345.678-9"
                    maxLength="12"
                  />
                  {rutError && (
                    <div className="invalid-feedback d-block mb-2">
                      {rutError}
                    </div>
                  )}

                  <label className="form-label small mb-1">Teléfono</label>
                  <input
                    className="form-control mb-2"
                    name="telefono"
                    value={formEdit.telefono}
                    onChange={handleEditChange}
                  />

                  <label className="form-label small mb-1">Fecha de nacimiento</label>
                  <input
                    type="date"
                    className="form-control mb-3"
                    name="fechaNacimiento"
                    value={formEdit.fechaNacimiento}
                    onChange={handleEditChange}
                  />

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-success"
                      onClick={guardarEdicion}
                      disabled={!!rutError}
                    >
                      Guardar
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={cancelarEdicion}
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h5>{p.nombreCompleto}</h5>
                  <p className="mb-1">
                    <strong>RUT:</strong> {p.rut}
                  </p>
                  {p.fechaNacimiento && (
                    <p className="mb-1">
                      <strong>F. Nacimiento:</strong> {p.fechaNacimiento}
                    </p>
                  )}
                  <p className="mb-1">
                    <strong>Teléfono:</strong> {p.telefono || "—"}
                  </p>
                  {p.username && (
                    <p className="mb-1 text-muted">
                      <strong>Usuario:</strong> {p.username}
                    </p>
                  )}
                  {isAdmin && (
                    <div className="d-flex gap-2 mt-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => iniciarEdicion(p)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => eliminar(p.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Pacientes;
