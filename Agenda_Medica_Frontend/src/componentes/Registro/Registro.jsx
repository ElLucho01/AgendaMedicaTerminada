import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { mapearRolBackend } from "../../utils/roles";
import { formatearRut, mensajeErrorRut, esRutValido } from "../../utils/rut";

function Registro() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombreCompleto: "",
    username: "",
    rut: "",
    correo: "",
    fechaNacimiento: "",
    telefono: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rutError, setRutError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "rut") {
      setRutError(mensajeErrorRut(value));
    }
  };

  const handleRutBlur = () => {
    if (form.rut && esRutValido(form.rut)) {
      setForm({ ...form, rut: formatearRut(form.rut) });
      setRutError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.nombreCompleto ||
      !form.username ||
      !form.correo ||
      !form.password ||
      !form.rut
    ) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    const rutMsg = mensajeErrorRut(form.rut);
    if (rutMsg) {
      setRutError(rutMsg);
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        username: form.username,
        password: form.password,
        email: form.correo,
        rol: "ROLE_USER",
        nombreCompleto: form.nombreCompleto,
        rut: formatearRut(form.rut),
        fechaNacimiento: form.fechaNacimiento || null,
        telefono: form.telefono,
      });

      const { data } = await api.post("/auth/login", {
        username: form.username,
        password: form.password,
      });

      login(
        {
          username: data.username,
          email: data.email,
          rol: mapearRolBackend(data.rol),
        },
        data.token
      );

      toast.success(`Cuenta creada. Bienvenido, ${form.nombreCompleto}`);
      navigate("/mis-citas");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "No fue posible registrar al usuario. Intenta nuevamente.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card shadow p-4" style={{ width: "420px" }}>
        <h2 className="text-center mb-4">Registrarse</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nombre completo</label>
            <input
              type="text"
              className="form-control"
              name="nombreCompleto"
              value={form.nombreCompleto}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Nombre de usuario</label>
            <input
              type="text"
              className="form-control"
              name="username"
              value={form.username}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">RUT</label>
            <input
              type="text"
              className={`form-control ${rutError ? "is-invalid" : ""}`}
              name="rut"
              placeholder="12.345.678-9"
              value={form.rut}
              onChange={handleChange}
              onBlur={handleRutBlur}
              maxLength="12"
            />
            {rutError && <div className="invalid-feedback d-block">{rutError}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Correo electrónico</label>
            <input
              type="email"
              className="form-control"
              name="correo"
              value={form.correo}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Fecha de nacimiento</label>
            <input
              type="date"
              className="form-control"
              name="fechaNacimiento"
              value={form.fechaNacimiento}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Teléfono</label>
            <input
              type="text"
              className="form-control"
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-control"
              name="password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <button
            className="btn btn-success w-100"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creando..." : "Crear cuenta"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Registro;
