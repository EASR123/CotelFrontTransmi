import { Link } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
  return (
    <div className="notfound-container">
      <div className="notfound-content">
        <h1 className="notfound-title">404</h1>
        <p className="notfound-subtitle">
          Perdón las molestias, hoy estamos arreglando este lugar.
        </p>
        <p className="notfound-text">
          Ya lo arreglamos — mientras tanto, visita otros videos o vuelve al inicio.
        </p>

        <Link to="/dashboard" className="notfound-btn">
          ⬅️ Volver al Inicio
        </Link>
      </div>
    </div>
  );
}
