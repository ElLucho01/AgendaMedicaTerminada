import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { esAdmin } from "../../utils/roles";

function FormCita() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = esAdmin(user?.rol);

  const [cita, setCita] = useState({
    pacienteId: "",
    doctorId: "",
    fecha: "",
    hora: "",
    motivo: "",
  });

  const [pacientes, setPacientes] = useState([]);
  const [doctores, setDoctores] = useState([]);
  const [miPacienteId, setMiPacienteId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data: docs } = await api.get("/api/doctores");
        setDoctores(docs);
      } catch (e) {
        setError("No se pudieron cargar los doctores.");
      }

      if (isAdmin) {
        try {
          const { data: pacs } = await api.get("/api/pacientes");
          setPacientes(pacs);
        } catch (e) {
          setError("No se pudieron cargar los pacientes.");
        }
      } else {
        try {
          const { data: me } = await api.get("/api/pacientes/me");
          setMiPacienteId(me.id);
          setCita((c) => ({ ...c, pacienteId: me.id }));
        } catch (e) {
          setError("Tu usuario no tiene un perfil de paciente asociado.");
        }
      }
    };
    cargar();
  }, [isAdmin]);

  const handleChange = (e) => {
    setCita({ ...cita, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!cita.pacienteId || !cita.doctorId || !cita.fecha || !cita.hora) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      await api.post("/api/citas", {
        pacienteId: Number(cita.pacienteId),
        doctorId: Number(cita.doctorId),
        fecha: cita.fecha,
        hora: cita.hora,
        notas: cita.motivo,
      });
      toast.success("Cita agendada correctamente");
      setCita({
        pacienteId: isAdmin ? "" : miPacienteId,
        doctorId: "",
        fecha: "",
        hora: "",
        motivo: "",
      });
    } catch (e) {
      toast.error(e.response?.data?.message || "Error al agendar la cita.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h5 className="mb-3">Agendar Cita</h5>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      {isAdmin && (
        <div className="mb-3">
          <label>Paciente</label>
          <select
            name="pacienteId"
            value={cita.pacienteId}
            onChange={handleChange}
            className="form-control"
          >
            <option value="">Seleccionar paciente</option>
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombreCompleto} {p.username ? `(${p.username})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mb-3">
        <label>Doctor</label>
        <select
          name="doctorId"
          value={cita.doctorId}
          onChange={handleChange}
          className="form-control"
        >
          <option value="">Seleccionar doctor</option>
          {doctores.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nombreCompleto} - {d.especialidadNombre}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label>Fecha</label>
        <input
          type="date"
          name="fecha"
          value={cita.fecha}
          onChange={handleChange}
          className="form-control"
        />
      </div>

      <div className="mb-3">
        <label>Hora</label>
        <input
          type="time"
          name="hora"
          value={cita.hora}
          onChange={handleChange}
          className="form-control"
        />
      </div>

      <div className="mb-3">
        <label>Motivo de la consulta</label>
        <textarea
          name="motivo"
          value={cita.motivo}
          onChange={handleChange}
          className="form-control"
          rows="3"
        />
      </div>

      <button className="btn btn-primary w-100" type="submit">
        Agendar cita
      </button>
    </form>
  );
}

export default FormCita;
