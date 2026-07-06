import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { esAdmin } from "../../utils/roles";
import { formatearRut, mensajeErrorRut, esRutValido } from "../../utils/rut";

function Doctores() {
  const { user } = useAuth();
  const toast = useToast();
  const [doctores, setDoctores] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [formEdit, setFormEdit] = useState({});
  const [rutError, setRutError] = useState("");

  const isAdmin = esAdmin(user?.rol);

  const cargar = async () => {
    setLoading(true);
    try {
      const [resDoc, resEsp] = await Promise.all([
        api.get("/api/doctores"),
        api.get("/api/especialidades"),
      ]);
      setDoctores(resDoc.data);
      setEspecialidades(resEsp.data);
    } catch (e) {
      setError("Error al cargar los doctores o especialidades.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar este doctor?")) return;
    try {
      await api.delete(`/api/doctores/${id}`);
      toast.success("Doctor eliminado");
      cargar();
    } catch (e) {
      toast.error(
        e.response?.data?.message ||
          "No se puede eliminar: el doctor tiene citas asociadas."
      );
    }
  };

  const iniciarEdicion = (doc) => {
    setEditando(doc.id);
    setFormEdit({
      nombreCompleto: doc.nombreCompleto,
      matricula: doc.matricula,
      email: doc.email,
      telefono: doc.telefono || "",
      rut: doc.rut || "",
      especialidadId: doc.especialidadId,
    });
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
      await api.put(`/api/doctores/${editando}`, {
        ...formEdit,
        rut: formatearRut(formEdit.rut),
        especialidadId: Number(formEdit.especialidadId),
      });
      toast.success("Doctor actualizado");
      setEditando(null);
      setRutError("");
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.message || "Error al actualizar el doctor.");
    }
  };

  if (loading) {
    return <h4 className="text-center mt-4">Cargando doctores...</h4>;
  }

  return (
    <div className="container mt-4">
      <h3 className="mb-4 text-center">Lista de Doctores</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      {doctores.length === 0 && (
        <p className="text-muted text-center">No hay doctores registrados.</p>
      )}

      <div className="row g-3">
        {doctores.map((doc) => (
          <div key={doc.id} className="col-md-6">
            <div className="card shadow-sm p-3">
              {editando === doc.id ? (
                <>
                  <label className="form-label small mb-1">Nombre completo</label>
                  <input
                    className="form-control mb-2"
                    value={formEdit.nombreCompleto}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, nombreCompleto: e.target.value })
                    }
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
                  {rutError && <div className="invalid-feedback d-block mb-2">{rutError}</div>}
                  <label className="form-label small mb-1">Matrícula</label>
                  <input
                    className="form-control mb-2"
                    value={formEdit.matricula}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, matricula: e.target.value })
                    }
                  />
                  <label className="form-label small mb-1">Email</label>
                  <input
                    type="email"
                    className="form-control mb-2"
                    value={formEdit.email}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, email: e.target.value })
                    }
                  />
                  <label className="form-label small mb-1">Teléfono</label>
                  <input
                    className="form-control mb-2"
                    value={formEdit.telefono}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, telefono: e.target.value })
                    }
                  />
                  <label className="form-label small mb-1">Especialidad</label>
                  <select
                    className="form-control mb-3"
                    value={formEdit.especialidadId}
                    onChange={(e) =>
                      setFormEdit({
                        ...formEdit,
                        especialidadId: e.target.value,
                      })
                    }
                  >
                    {especialidades.map((esp) => (
                      <option key={esp.id} value={esp.id}>
                        {esp.nombre}
                      </option>
                    ))}
                  </select>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-success"
                      onClick={guardarEdicion}
                    >
                      Guardar
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => { setEditando(null); setRutError(""); }}
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h5>{doc.nombreCompleto}</h5>
                  <p className="text-muted mb-1">
                    <strong>Especialidad:</strong> {doc.especialidadNombre}
                  </p>
                  <p className="mb-1">
                    <strong>RUT:</strong> {doc.rut || "—"}
                  </p>
                  <p className="mb-1">
                    <strong>Matrícula:</strong> {doc.matricula}
                  </p>
                  <p className="mb-2">
                    <strong>Email:</strong> {doc.email}
                  </p>
                  {isAdmin && (
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => iniciarEdicion(doc)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => eliminar(doc.id)}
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

export default Doctores;
