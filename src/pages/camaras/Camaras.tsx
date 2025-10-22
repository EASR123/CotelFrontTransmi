import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Navigate } from "react-router-dom";
import Hls from "hls.js";
import "./Camaras.css";

const API_URL = "http://127.0.0.1:8000/api/streams/by-category/";

export default function Camaras() {
  const { user, token } = useAuth();
  const [camaras, setCamaras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [refresh, setRefresh] = useState(0);

  if (!user) return <Navigate to="/auth/login" replace />;

  // 🔹 Cargar cámaras desde el backend
  useEffect(() => {
    const fetchCamaras = async () => {
      try {
        const res = await fetch(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        const cams: any[] = [];
        for (const cat of data) {
          if (cat.category_name?.toLowerCase().includes("camara")) {
            cams.push(...cat.streams);
          }
        }

        setCamaras(cams);
      } catch (err) {
        console.error("Error al cargar cámaras:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCamaras();
  }, [token]);

  // 🔹 Elegir 3 cámaras destacadas
  const destacadas = camaras.slice(0, 3);

  return (
    <div className="camaras-page">
      <h1>📡 Monitoreo de Cámaras</h1>
      <p className="subtitle">
        Visualiza las cámaras activas en tiempo real y consulta información detallada.
      </p>

      {/* 🔸 Cámaras en vivo (3 destacadas) */}
      {loading ? (
        <p className="loading">Cargando cámaras...</p>
      ) : destacadas.length === 0 ? (
        <p className="no-data">No hay cámaras disponibles.</p>
      ) : (
        <div className="camaras-grid">
          {destacadas.map((cam) => (
            <CameraCard key={cam.id} cam={cam} />
          ))}
        </div>
      )}

      {/* 🔸 Lista de todas las cámaras */}
      <h2 className="list-title">📋 Todas las Cámaras</h2>
      {camaras.length > 0 ? (
        <table className="cam-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Fuente</th>
              <th>Ver</th>
            </tr>
          </thead>
          <tbody>
            {camaras.map((cam, i) => (
              <tr key={cam.id}>
                <td>{i + 1}</td>
                <td>{cam.stream_display_name}</td>
                <td>{cam.category_name}</td>
                <td className="cam-url">
                  {cam.stream_source.length > 40
                    ? cam.stream_source.slice(0, 40) + "..."
                    : cam.stream_source}
                </td>
                <td>
                  <button className="btn-ver" onClick={() => setSelected(cam)}>
                    👁️ Ver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        !loading && <p className="no-data">No se encontraron cámaras.</p>
      )}

      {/* 🔸 Modal con video funcional y botón de actualización */}
      {selected && (
        <CameraModal
          cam={selected}
          onClose={() => setSelected(null)}
          refresh={refresh}
          onRefresh={() => setRefresh((r) => r + 1)}
        />
      )}
    </div>
  );
}

// ===================================================
// 🔹 Componente de cada cámara destacada
// ===================================================
function CameraCard({ cam }: { cam: any }) {
  const videoId = `video-${cam.id}`;

  useEffect(() => {
    const video = document.getElementById(videoId) as HTMLVideoElement;
    if (!video || !cam.stream_source) return;

    if (Hls.isSupported() && cam.stream_source.endsWith(".m3u8")) {
      const hls = new Hls();
      hls.loadSource(cam.stream_source);
      hls.attachMedia(video);
      return () => hls.destroy();
    } else {
      video.src = cam.stream_source;
    }
  }, [cam.stream_source]);

  return (
    <div className="cam-card">
      <h3>{cam.stream_display_name}</h3>
      <video
        id={videoId}
        className="cam-video"
        controls
        autoPlay
        muted
        playsInline
      />
      <p className="cam-category">{cam.category_name}</p>
    </div>
  );
}

// ===================================================
// 🔹 Modal con video dinámico y botón de actualización
// ===================================================
function CameraModal({
  cam,
  onClose,
  refresh,
  onRefresh,
}: {
  cam: any;
  onClose: () => void;
  refresh: number;
  onRefresh: () => void;
}) {
  const videoId = `modal-video-${cam.id}`;

  useEffect(() => {
    const video = document.getElementById(videoId) as HTMLVideoElement;
    if (!video) return;

    if (Hls.isSupported() && cam.stream_source.endsWith(".m3u8")) {
      const hls = new Hls();
      hls.loadSource(cam.stream_source);
      hls.attachMedia(video);
      video.play().catch(() => {});
      return () => hls.destroy();
    } else {
      video.src = cam.stream_source;
    }
  }, [cam.stream_source, refresh]); // 👈 se vuelve a ejecutar al presionar "Actualizar"

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>{cam.stream_display_name}</h3>
        <video
          id={videoId}
          className="modal-video"
          controls
          autoPlay
          muted
          playsInline
        />
        <p>
          <b>Categoría:</b> {cam.category_name}
        </p>
        <p>
          <b>Fuente:</b> {cam.stream_source}
        </p>

        <div className="modal-buttons">
          <button className="btn-refresh" onClick={onRefresh}>
            🔄 Actualizar Cámara
          </button>
          <button className="btn-cerrar" onClick={onClose}>
            ❌ Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
