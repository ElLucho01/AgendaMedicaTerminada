import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { formatearRut, mensajeErrorRut, esRutValido } from "../../utils/rut";

function FormMedico() {
  const toast = useToast();
  const [medico, setMedico] = useState({
    nombreCompleto: "",
    matricula: "",
    email: "",
    telefono: "",
    rut: "",
    especialidadId: "",
  });
  const [especialidades, setEspecialidades] = useState([]);
  const [error, setError] = useState("");
  const [rutError, setRutError] = useState("");

  useEffect(() => {
    api
      .get("/api/especialidades")
      .then((r) => setEspecialidades(r.data))
      .catch(() => setError("No se pudieron cargar las especialidades."));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMedico({ ...medico, [name]: value });
    if (name === "rut") {
      setRutError(mensajeErrorRut(value));
    }
  };

  const handleRutBlur = () => {
    if (medico.rut && esRutValido(medico.rut)) {
      setMedico({ ...medico, rut: formatearRut(medico.rut) });
      setRutError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !medico.nombreCompleto ||
      !medico.matricula ||
      !medico.email ||
      !medico.rut ||
      !medico.especialidadId
    ) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    const rutMsg = mensajeErrorRut(medico.rut);
    if (rutMsg) {
      setRutError(rutMsg);
      return;
    }

    try {
      await api.post("/api/doctores", {
        ...medico,
        rut: formatearRut(medico.rut),
        especialidadId: Number(medico.especialidadId),
      });
      toast.success("Doctor creado correctamente");
      setMedico({
        nombreCompleto: "",
        matricula: "",
        email: "",
        telefono: "",
        rut: "",
        especialidadId: "",
      });
      setRutError("");
    } catch (e) {
      toast.error(e.response?.data?.message || "Error al crear el doctor.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h5 className="mb-3">Crear Doctor</h5>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="mb-3">
        <label>Nombre completo</label>
        <input
          className="form-control"
          name="nombreCompleto"
          value={medico.nombreCompleto}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>RUT</label>
        <input
          className={`form-control ${rutError ? "is-invalid" : ""}`}
          name="rut"
          value={medico.rut}
          onChange={handleChange}
          onBlur={handleRutBlur}
          placeholder="12.345.678-9"
          maxLength="12"
        />
        {rutError && <div className="invalid-feedback d-block">{rutError}</div>}
      </div>

      <div className="mb-3">
        <label>Matrícula profesional</label>
        <input
          className="form-control"
          name="matricula"
          value={medico.matricula}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Email</label>
        <input
          type="email"
          className="form-control"
          name="email"
          value={medico.email}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Teléfono (opcional)</label>
        <input
          className="form-control"
          name="telefono"
          value={medico.telefono}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Especialidad</label>
        <select
          className="form-control"
          name="especialidadId"
          value={medico.especialidadId}
          onChange={handleChange}
        >
          <option value="">Seleccionar especialidad</option>
          {especialidades.map((esp) => (
            <option key={esp.id} value={esp.id}>
              {esp.nombre}
            </option>
          ))}
        </select>
      </div>

      <button className="btn btn-success w-100" type="submit">
        Crear doctor
      </button>
    </form>
  );
}

export default FormMedico;
