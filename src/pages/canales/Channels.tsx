import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Navigate } from "react-router-dom";
import Hls from "hls.js";
import "./Channels.css";

const API_URL = "http://127.0.0.1:8000/api/streams/by-category/";
const PROXY_URL = "http://127.0.0.1:8000/api/streams/proxy/?url=";

// Función para nombre legible si no hay stream_display_name
function friendlyNameFromUrl(url: string) {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").filter(Boolean).pop() || "";
    return (last || u.hostname || "Canal").replace(/[-_]/g, " ");
  } catch {
    const last = (url || "").split("/").filter(Boolean).pop() || "";
    return (last || "Canal").replace(/[-_]/g, " ");
  }
}

export default function Channels() {
  const { user, token } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [extension, setExtension] = useState("todos");

  // 🔹 Control de calidad de video
  const [hlsInstance, setHlsInstance] = useState<any>(null);
  const [qualityOptions, setQualityOptions] = useState<any[]>([]);
  const [selectedQuality, setSelectedQuality] = useState("auto");

  const videoRef = useRef<HTMLVideoElement>(null);

  // Si no hay usuario autenticado → redirige al login
  if (!user || !token) return <Navigate to="/auth/login" replace />;

  // 1️⃣ Cargar categorías de canales desde API
  useEffect(() => {
    if (!token) return;
    fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Error al cargar categorías:", err));
  }, [token]);

  // 2️⃣ Reproducir canal
  const playStream = (url: string) => {
    if (!url) return;
    const video = videoRef.current!;
    const proxied = `${PROXY_URL}${encodeURIComponent(url)}`;
    video.pause();
    video.removeAttribute("src");
    video.load();

    if (url.endsWith(".m3u8") || url.endsWith(".m3u9")) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          autoStartLoad: true,
          startLevel: -1,
          capLevelToPlayerSize: true,
          maxBufferLength: 15,
        });

        hls.loadSource(proxied);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          const levels = hls.levels.map((l: any, i: number) => ({
            index: i,
            label: `${l.height}p`,
            height: l.height,
          }));
          setQualityOptions(levels);
          setHlsInstance(hls);
          video.play().catch(() => console.warn("Autoplay bloqueado"));
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          if (
            data.type === Hls.ErrorTypes.NETWORK_ERROR ||
            data.details === "bufferStalledError"
          ) {
            console.warn("⚠️ Red lenta, reduciendo calidad...");
            hls.nextLevel = hls.levels.length - 1;
          }
        });

        setHlsInstance(hls);
        return () => hls.destroy();
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = proxied;
        video.play();
      }
    } else {
      video.src = proxied;
      video.play();
    }
  };

  // 3️⃣ Filtrar resultados
  const filteredCategories = categories.map((cat) => {
    const filteredStreams = cat.streams.filter((s: any) => {
      const matchName =
        s.stream_display_name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        s.stream_source.toLowerCase().includes(search.toLowerCase());
      const matchExt =
        extension === "todos" ||
        s.stream_source.toLowerCase().endsWith(extension);
      return matchName && matchExt;
    });
    return { ...cat, streams: filteredStreams };
  });

  // 4️⃣ Cambiar calidad manualmente
  const handleQualityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedQuality(value);
    if (hlsInstance) {
      if (value === "auto") hlsInstance.currentLevel = -1;
      else hlsInstance.currentLevel = parseInt(value);
    }
  };

  return (
    <div className="channels-layout">
      <aside className="sidebar">
        <h2 className="sidebar-title">📺 Canales por Categoría</h2>

        <div className="filter-box">
          <input
            type="text"
            placeholder="Buscar canal..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="filter-select"
            value={extension}
            onChange={(e) => setExtension(e.target.value)}
          >
            <option value="todos">Todos</option>
            <option value=".m3u8">.m3u8</option>
            <option value=".m3u9">.m3u9</option>
            <option value=".mp4">.mp4</option>
            <option value=".mkv">.mkv</option>
          </select>
        </div>

        <div className="category-list">
          {filteredCategories.map((cat) => (
            <div key={cat.category_id} className="category-block">
              <h3 className="category-title">📂 {cat.category_name}</h3>
              {cat.streams.length > 0 ? (
                cat.streams.map((s: any) => (
                  <div
                    key={s.id}
                    className={`channel-item ${
                      selected?.id === s.id ? "active" : ""
                    }`}
                    onClick={() => {
                      setSelected(s);
                      playStream(s.stream_source);
                    }}
                  >
                    {s.stream_icon && (
                      <img
                        src={s.stream_icon}
                        alt={s.stream_display_name}
                        className="channel-icon"
                        onError={(e) => ((e.target as any).style.display = "none")}
                      />
                    )}
                    <span className="channel-name">
                      {s.stream_display_name ||
                        friendlyNameFromUrl(s.stream_source)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="empty-cat">Sin canales</p>
              )}
            </div>
          ))}
        </div>
      </aside>

      <main className="video-main">
        {selected ? (
          <>
            <h2 className="video-title">
              {selected.stream_display_name ||
                friendlyNameFromUrl(selected.stream_source)}
            </h2>

            {qualityOptions.length > 0 && (
              <select
                className="filter-select"
                value={selectedQuality}
                onChange={handleQualityChange}
                style={{ marginBottom: "10px" }}
              >
                <option value="auto">Auto</option>
                {qualityOptions.map((q) => (
                  <option key={q.index} value={q.index}>
                    {q.label}
                  </option>
                ))}
              </select>
            )}

            <button
              className="btn"
              onClick={() => {
                const video = videoRef.current;
                if (video) {
                  if (document.pictureInPictureElement) {
                    document.exitPictureInPicture();
                  } else if (video.requestPictureInPicture) {
                    video.requestPictureInPicture();
                  } else {
                    alert("Tu navegador no soporta Picture-in-Picture 😢");
                  }
                }
              }}
            >
              Ver en miniatura
            </button>

            <video
              ref={videoRef}
              className="video-player"
              controls
              autoPlay
              muted
              playsInline
              preload="auto"
              style={{
                width: "100%",
                maxHeight: "500px",
                objectFit: "contain",
                background: "#000",
              }}
            />
            <p className="video-source">Fuente: {selected.stream_source}</p>
          </>
        ) : (
          <p className="no-video">Selecciona un canal para reproducir</p>
        )}
      </main>
    </div>
  );
}
