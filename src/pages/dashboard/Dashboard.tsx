import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Hls from "hls.js";
import "./Dashboard.css";

const API_URL = "http://127.0.0.1:8000/api/streams/by-category/";
const PROXY_URL = "http://127.0.0.1:8000/api/streams/proxy/?url=";

export default function Dashboard() {
  const [categories, setCategories] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const rowRefs = useRef<HTMLDivElement[]>([]);
  const navigate = useNavigate();

  // 🔹 Cargar categorías
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data);
        setFiltered(data);
      })
      .catch((err) => console.error("Error al cargar streams:", err));
  }, []);

  // 🔍 Filtrar por nombre o categoría
  useEffect(() => {
    const query = search.toLowerCase();
    if (!query) {
      setFiltered(categories);
      return;
    }
    const filteredData = categories
      .map((cat) => ({
        ...cat,
        streams: cat.streams.filter(
          (s: any) =>
            s.stream_display_name.toLowerCase().includes(query) ||
            cat.category_name.toLowerCase().includes(query)
        ),
      }))
      .filter((cat) => cat.streams.length > 0);
    setFiltered(filteredData);
  }, [search, categories]);

  // 🔹 Previsualización de video (10 seg)
  const handlePreview = (stream: any, videoEl: HTMLVideoElement, thumbEl?: HTMLImageElement) => {
    if (!stream.stream_source || !videoEl) return;

    const url = `${PROXY_URL}${encodeURIComponent(stream.stream_source)}`;
    const previewTime = 10000; // ⏱️ 10 segundos

    // Oculta la imagen mientras se previsualiza
    if (thumbEl) thumbEl.style.display = "none";
    videoEl.style.display = "block";

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(videoEl);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        videoEl.play().catch(() => {});
        setTimeout(() => {
          videoEl.pause();
          videoEl.currentTime = 0;
          hls.destroy();
          // Restaurar imagen al terminar
          videoEl.style.display = "none";
          if (thumbEl) thumbEl.style.display = "block";
        }, previewTime);
      });
    } else {
      videoEl.src = url;
      videoEl.play().catch(() => {});
      setTimeout(() => {
        videoEl.pause();
        videoEl.currentTime = 0;
        videoEl.style.display = "none";
        if (thumbEl) thumbEl.style.display = "block";
      }, previewTime);
    }
  };

  // 🔹 Scroll carrusel
  const scrollRow = (index: number, direction: "left" | "right") => {
    const ref = rowRefs.current[index];
    if (!ref) return;
    const amount = 400;
    ref.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  return (
    <div className="prime-dashboard">
      <header className="prime-header">
        <div className="header-top">
          <h1>🎥 Bienvenido a CotelTV</h1>
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Buscar por nombre o categoría..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <p>Explora tus canales, cámaras, películas y series favoritas</p>
      </header>

      {filtered.slice(0, 4).map((cat, idx) => (
        <section key={idx} className="prime-section">
          <div className="prime-section-header">
            <h2>{cat.category_name || "Categoría"}</h2>
            <Link
              to={`/categoria/${encodeURIComponent(cat.category_name)}`}
              className="see-all"
            >
              Ver todo →
            </Link>
          </div>

          <div className="carousel-container">
            <button
              className="scroll-btn left"
              onClick={() => scrollRow(idx, "left")}
            >
              ‹
            </button>

            <div
              className="prime-row"
              ref={(el) => {
                if (el) rowRefs.current[idx] = el;
              }}
            >
              {cat.streams.slice(0, 12).map((s: any) => (
                <div
                  key={s.id}
                  className="prime-card"
                  onClick={() => navigate(`/stream/${s.id}`)}
                  onMouseEnter={(e) => {
                    const card = e.currentTarget;
                    const videoEl = card.querySelector("video")!;
                    const thumbEl = card.querySelector("img")!;
                    handlePreview(s, videoEl, thumbEl);
                  }}
                  onMouseLeave={(e) => {
                    const card = e.currentTarget;
                    const videoEl = card.querySelector("video")!;
                    const thumbEl = card.querySelector("img")!;
                    videoEl.pause();
                    videoEl.currentTime = 0;
                    videoEl.style.display = "none";
                    if (thumbEl) thumbEl.style.display = "block";
                  }}
                >
                  {s.stream_icon ? (
                    <img
                      src={s.stream_icon}
                      alt={s.stream_display_name}
                      className="thumb"
                    />
                  ) : (
                    <div className="thumb placeholder">🎬</div>
                  )}
                  <video muted playsInline className="preview"></video>
                  <div className="prime-card-info">
                    <h3>{s.stream_display_name}</h3>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="scroll-btn right"
              onClick={() => scrollRow(idx, "right")}
            >
              ›
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}
