import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Hls from "hls.js";
import "./categoriaPage.css";

const API_URL = "http://127.0.0.1:8000/api/streams/by-category/";
const PROXY_URL = "http://127.0.0.1:8000/api/streams/proxy/?url=";

export default function CategoriaPage() {
  const { nombreCategoria } = useParams(); // ← URL dinámica
  const [streams, setStreams] = useState<any[]>([]);
  const [categoria, setCategoria] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        const decoded = decodeURIComponent(nombreCategoria || "").toLowerCase();
        const found = data.find(
          (cat: any) =>
            cat.category_name &&
            cat.category_name.toLowerCase() === decoded
        );

        if (found) {
          setCategoria(found.category_name);
          setStreams(found.streams);
        } else {
          // Si no se encuentra exactamente, intenta por coincidencia parcial
          const fuzzy = data.find(
            (cat: any) =>
              cat.category_name &&
              cat.category_name.toLowerCase().includes(decoded)
          );
          if (fuzzy) {
            setCategoria(fuzzy.category_name);
            setStreams(fuzzy.streams);
          }
        }
      })
      .catch((err) => console.error("Error cargando categoría:", err));
  }, [nombreCategoria]);

  return (
    <div className="categoria-page">
      <header className="categoria-header">
        <Link to="/dashboard" className="back-btn">
          ← Volver
        </Link>
        <h1>{categoria || "Categoría"}</h1>
      </header>

      {streams.length === 0 ? (
        <p className="no-results">⚠️ No se encontraron contenidos.</p>
      ) : (
        <div className="categoria-grid">
          {streams.map((s: any) => (
            <div
              key={s.id}
              className="categoria-card"
              onClick={() => navigate(`/stream/${s.id}`)}
            >
              {s.stream_icon ? (
                <img src={s.stream_icon} alt={s.stream_display_name} />
              ) : (
                <div className="placeholder">🎬</div>
              )}
              <h3>{s.stream_display_name}</h3>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
