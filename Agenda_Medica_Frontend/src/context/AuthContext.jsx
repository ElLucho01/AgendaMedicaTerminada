import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { decodeJwtPayload, isTokenExpired } from "../utils/jwt";
import { mapearRolBackend } from "../utils/roles";
import { setOnUnauthorized } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (storedUser && storedToken) {
      if (isTokenExpired(storedToken)) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      } else {
        try {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        } catch (e) {
          localStorage.removeItem("user");
          localStorage.removeItem("token");
        }
      }
    }
    setLoading(false);

    setOnUnauthorized(() => {
      setUser(null);
      setToken(null);
      navigate("/", { replace: true });
    });
  }, [navigate]);

  const login = (userData, tokenValue) => {
    const payload = decodeJwtPayload(tokenValue);
    const rolNormalizado =
      mapearRolBackend(userData?.rol) ||
      mapearRolBackend(payload?.roles?.[0]) ||
      userData?.rol ||
      null;

    const userCompleto = { ...userData, rol: rolNormalizado };
    setUser(userCompleto);
    setToken(tokenValue);
    localStorage.setItem("user", JSON.stringify(userCompleto));
    localStorage.setItem("token", tokenValue);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
