import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { ROLES, mapearRolBackend } from "../../utils/roles";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Por favor ingresa usuario y contraseña.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { username, password });

      if (!data.token) {
        setError("La respuesta del servidor no incluyó un token.");
        return;
      }

      const userData = {
        username: data.username,
        email: data.email,
        rol: mapearRolBackend(data.rol),
      };

      login(userData, data.token);
      toast.success(`Bienvenido, ${userData.username}`);

      if (userData.rol === ROLES.ADMIN) navigate("/admin");
      else if (userData.rol === ROLES.MEDICO) navigate("/pacientes");
      else navigate("/mis-citas");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Credenciales inválidas. Verifica tu usuario y contraseña.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card shadow p-4" style={{ width: "400px" }}>
        <h2 className="text-center mb-4">Iniciar Sesión</h2>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">Usuario</label>
            <input
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin / tu_usuario"
              autoComplete="username"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              autoComplete="current-password"
            />
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <button
            className="btn btn-primary w-100"
            type="submit"
            disabled={loading}
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
