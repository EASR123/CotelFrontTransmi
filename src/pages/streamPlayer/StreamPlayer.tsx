import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Hls from "hls.js";
import "./StreamPlayer.css";

const PROXY_URL = "http://127.0.0.1:8000/api/streams/proxy/?url=";

export default function StreamPlayer() {
  const { id } = useParams();
  const [stream, setStream] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 🔹 Cargar stream por ID
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/streams/by-category/")
      .then((res) => res.json())
      .then((data) => {
        const allStreams = data.flatMap((cat: any) => cat.streams);
        const found = allStreams.find((s: any) => String(s.id) === id);
        setStream(found);
      });
  }, [id]);

  // 🔹 Reproducir stream
  useEffect(() => {
    if (!stream || !videoRef.current) return;
    const video = videoRef.current;
    const url = `${PROXY_URL}${encodeURIComponent(stream.stream_source)}`;

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play());
      return () => hls.destroy();
    } else {
      video.src = url;
      video.play();
    }
  }, [stream]);

  return (
    <div className="player-page">
      <header className="player-header">
        <Link to="/dashboard" className="back-btn">← Volver</Link>
        <h1>{stream?.stream_display_name || "Reproduciendo..."}</h1>
      </header>

      <div className="player-container">
        <video ref={videoRef} className="player-video" controls autoPlay playsInline />
      </div>
    </div>
  );
}
