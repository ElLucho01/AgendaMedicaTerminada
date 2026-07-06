import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Login from "../componentes/Login/Login";
import Registro from "../componentes/Registro/Registro";
import { useAuth } from "../context/AuthContext";

function PantallaLogin() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (user) {
      if (user.rol === "administrador") navigate("/admin", { replace: true });
      else if (user.rol === "medico") navigate("/pacientes", { replace: true });
      else navigate("/mis-citas", { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <div className="text-center mt-5">Cargando...</div>;
  }

  return (
    <div className="container mt-5">
      <div className="row justify-content-center g-4">
        <div className="col-md-5">
          <Login />
        </div>
        <div className="col-md-5">
          <Registro />
        </div>
      </div>
    </div>
  );
}

export default PantallaLogin;
