import { useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { formatearRut, mensajeErrorRut, esRutValido } from "../../utils/rut";

function FormPaciente() {
  const toast = useToast();
  const [paciente, setPaciente] = useState({
    nombreCompleto: "",
    rut: "",
    fechaNacimiento: "",
    telefono: "",
    username: "",
    password: "",
    email: "",
  });
  const [error, setError] = useState("");
  const [rutError, setRutError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaciente({ ...paciente, [name]: value });
    if (name === "rut") {
      setRutError(mensajeErrorRut(value));
    }
  };

  const handleRutBlur = () => {
    if (paciente.rut && esRutValido(paciente.rut)) {
      setPaciente({ ...paciente, rut: formatearRut(paciente.rut) });
      setRutError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!paciente.nombreCompleto || !paciente.rut || !paciente.fechaNacimiento) {
      setError("Nombre, RUT y fecha de nacimiento son obligatorios.");
      return;
    }

    const rutMsg = mensajeErrorRut(paciente.rut);
    if (rutMsg) {
      setRutError(rutMsg);
      return;
    }

    try {
      // Enviar el RUT normalizado (sin puntos) al backend
      const payload = { ...paciente, rut: formatearRut(paciente.rut) };
      await api.post("/api/pacientes", payload);
      toast.success("Paciente creado correctamente");
      setPaciente({
        nombreCompleto: "",
        rut: "",
        fechaNacimiento: "",
        telefono: "",
        username: "",
        password: "",
        email: "",
      });
      setRutError("");
    } catch (e) {
      toast.error(
        e.response?.data?.message || "Error al crear el paciente."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h5 className="mb-3">Crear Paciente</h5>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="mb-3">
        <label>Nombre completo</label>
        <input
          className="form-control"
          name="nombreCompleto"
          value={paciente.nombreCompleto}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>RUT</label>
        <input
          className={`form-control ${rutError ? "is-invalid" : ""}`}
          name="rut"
          value={paciente.rut}
          onChange={handleChange}
          onBlur={handleRutBlur}
          placeholder="12.345.678-9"
          maxLength="12"
        />
        {rutError && <div className="invalid-feedback d-block">{rutError}</div>}
      </div>

      <div className="mb-3">
        <label>Fecha de nacimiento</label>
        <input
          type="date"
          className="form-control"
          name="fechaNacimiento"
          value={paciente.fechaNacimiento}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Teléfono</label>
        <input
          className="form-control"
          name="telefono"
          value={paciente.telefono}
          onChange={handleChange}
        />
      </div>

      <hr />
      <p className="text-muted small">
        Opcional: crea también una cuenta de acceso al sistema.
      </p>

      <div className="mb-3">
        <label>Username (opcional)</label>
        <input
          className="form-control"
          name="username"
          value={paciente.username}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Email (opcional)</label>
        <input
          type="email"
          className="form-control"
          name="email"
          value={paciente.email}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Contraseña (opcional)</label>
        <input
          type="password"
          className="form-control"
          name="password"
          value={paciente.password}
          onChange={handleChange}
        />
      </div>

      <button className="btn btn-success w-100" type="submit">
        Crear paciente
      </button>
    </form>
  );
}

export default FormPaciente;
