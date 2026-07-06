import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "./Ficha.css";

function Ficha() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [ficha, setFicha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await api.get(`/api/fichas/${id}`);
        setFicha(data);
      } catch (e) {
        setError("No se pudo cargar la ficha.");
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [id]);

  if (loading) {
    return <h4 className="text-center mt-4">Cargando ficha...</h4>;
  }

  if (error || !ficha) {
    return (
      <div className="container mt-4 text-center">
        <div className="alert alert-danger">{error || "Ficha no encontrada"}</div>
        <button
          className="btn btn-outline-secondary mt-3"
          onClick={() => navigate(-1)}
        >
          Volver
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)}>
        ←
      </button>

      <div className="medical-record">
        <div className="line"></div>
        <h1>FICHA MÉDICA</h1>
        <div className="line"></div>

        <div className="info">
          <p>
            <strong>Paciente</strong> : {ficha.pacienteNombre}
          </p>
          <p>
            <strong>Doctor</strong> : {ficha.doctorNombre}
          </p>
          <p>
            <strong>Fecha de creación</strong> : {ficha.fechaCreacion}
          </p>
        </div>

        <h2>Diagnóstico</h2>
        <div className="separator"></div>
        <p>{ficha.diagnostico}</p>

        <h2>Prescripción</h2>
        <div className="separator"></div>
        <p>{ficha.prescripcion}</p>

        <div className="line bottom"></div>
      </div>
    </div>
  );
}

export default Ficha;
