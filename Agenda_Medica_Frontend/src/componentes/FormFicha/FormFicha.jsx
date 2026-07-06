import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

function FormFicha() {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const citaIdInicial = searchParams.get("citaId") || "";

  const [ficha, setFicha] = useState({
    citaId: citaIdInicial,
    diagnostico: "",
    prescripcion: "",
  });

  const [citas, setCitas] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await api.get("/api/citas");
        // Solo citas ATENDIDAS y que NO tengan ficha ya creada
        const atendidas = data.filter((c) => c.estado === "ATENDIDA");
        setCitas(atendidas);

        // Si hay un citaId en query string, preseleccionarlo
        if (citaIdInicial) {
          setFicha((f) => ({ ...f, citaId: citaIdInicial }));
        }
      } catch (e) {
        setError("No se pudieron cargar las citas.");
      }
    };
    cargar();
  }, [citaIdInicial]);

  const handleChange = (e) => {
    setFicha({ ...ficha, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!ficha.citaId || !ficha.diagnostico || !ficha.prescripcion) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      await api.post("/api/fichas", {
        citaId: Number(ficha.citaId),
        diagnostico: ficha.diagnostico,
        prescripcion: ficha.prescripcion,
      });
      toast.success("Ficha clinica creada correctamente");
      setFicha({ citaId: "", diagnostico: "", prescripcion: "" });
      // Redirigir al listado de citas
      navigate("/citas");
    } catch (e) {
      toast.error(
        e.response?.data?.message ||
          "Error al crear la ficha. Verifica que la cita este en estado ATENDIDA y no tenga ficha."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h5 className="mb-3">Crear Ficha Medica</h5>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="mb-3">
        <label>Cita atendida (sin ficha)</label>
        <select
          className="form-control"
          name="citaId"
          value={ficha.citaId}
          onChange={handleChange}
        >
          <option value="">Seleccionar cita atendida</option>
          {citas.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.id} - {c.pacienteNombre} con {c.doctorNombre} ({c.fecha})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label>Diagnostico</label>
        <textarea
          className="form-control"
          name="diagnostico"
          rows="3"
          value={ficha.diagnostico}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label>Prescripcion</label>
        <textarea
          className="form-control"
          name="prescripcion"
          rows="3"
          value={ficha.prescripcion}
          onChange={handleChange}
        />
      </div>

      <button className="btn btn-primary w-100" type="submit">
        Crear ficha
      </button>
    </form>
  );
}

export default FormFicha;
