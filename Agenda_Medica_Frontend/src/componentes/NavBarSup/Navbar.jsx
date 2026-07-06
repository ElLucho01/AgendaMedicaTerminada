import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROLES, rolLegible } from "../../utils/roles";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm px-4">
      <div className="container-fluid">
        <Link to="/" className="navbar-brand fw-bold text-decoration-none">
          Agenda Médica
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarMain">
          <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
            {!user ? (
              <Link to="/" className="btn btn-outline-primary">
                Iniciar Sesión
              </Link>
            ) : (
              <>
                <span className="badge bg-secondary me-2">
                  {rolLegible(user.rol)}
                </span>
                <span className="me-2 fw-semibold">{user.username}</span>

                {user.rol === ROLES.PACIENTE && (
                  <>
                    <Link to="/mis-citas" className="btn btn-outline-primary btn-sm">
                      Mis Citas
                    </Link>
                    <Link to="/mis-fichas" className="btn btn-outline-primary btn-sm">
                      Mis Fichas
                    </Link>
                    <Link to="/doctores" className="btn btn-outline-primary btn-sm">
                      Doctores
                    </Link>
                    <Link to="/especialidades" className="btn btn-outline-primary btn-sm">
                      Especialidades
                    </Link>
                    <Link to="/cita" className="btn btn-outline-primary btn-sm">
                      Agendar Cita
                    </Link>
                  </>
                )}

                {user.rol === ROLES.MEDICO && (
                  <>
                    <Link to="/pacientes" className="btn btn-outline-primary btn-sm">
                      Pacientes
                    </Link>
                    <Link to="/cita" className="btn btn-outline-primary btn-sm">
                      Agendar
                    </Link>
                    <Link to="/citas" className="btn btn-outline-primary btn-sm">
                      Citas
                    </Link>
                    <Link to="/historial" className="btn btn-outline-primary btn-sm">
                      Fichas
                    </Link>
                    <Link to="/doctores" className="btn btn-outline-primary btn-sm">
                      Doctores
                    </Link>
                    <Link to="/especialidades" className="btn btn-outline-primary btn-sm">
                      Especialidades
                    </Link>
                  </>
                )}

                {user.rol === ROLES.ADMIN && (
                  <>
                    <Link to="/admin" className="btn btn-primary btn-sm">
                      Panel Admin
                    </Link>
                    <Link to="/pacientes" className="btn btn-outline-primary btn-sm">
                      Pacientes
                    </Link>
                    <Link to="/doctores" className="btn btn-outline-primary btn-sm">
                      Doctores
                    </Link>
                    <Link to="/especialidades" className="btn btn-outline-primary btn-sm">
                      Especialidades
                    </Link>
                    <Link to="/historial" className="btn btn-outline-primary btn-sm">
                      Fichas
                    </Link>
                    <Link to="/citas" className="btn btn-outline-primary btn-sm">
                      Citas
                    </Link>
                  </>
                )}

                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
