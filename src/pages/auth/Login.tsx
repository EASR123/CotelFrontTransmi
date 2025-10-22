import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import FormInput from "../../components/FormInput";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ usuario: "", password: "" });
  const [updateForm, setUpdateForm] = useState({ new_email: "", new_password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [message, setMessage] = useState("");

  // ==========================================================
  // 🧩 HANDLERS
  // ==========================================================
  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOverlayClick = (e: any) => {
    if (e.target.classList.contains("modal-overlay")) setShowModal(false);
  };

  // ==========================================================
  // 🧩 LOGIN
  // ==========================================================
  const handleLogin = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: form.usuario,
          COD_CLIENTE: form.usuario,
          password: form.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || "Credenciales inválidas");

      // 🔐 Si requiere actualización de credenciales
      if (data.user && data.user.require_update) {
        setShowModal(true);
        return;
      }

      // ✅ Si ya está sincronizado => login normal
      if (data.access) {
        login(data.user, data.access);
        localStorage.setItem("access", data.access);
        navigate("/dashboard");
        return;
      }

      throw new Error("Respuesta inesperada del servidor.");

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // 🧩 ACTUALIZAR CREDENCIALES
  // ==========================================================
  const handleUpdate = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/first-update/", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuario: form.usuario,
          password: form.password,
          new_email: updateForm.new_email,
          new_password: updateForm.new_password,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error);

      // Mostrar modal de éxito
      setShowModal(false);
      setMessage("✅ Credenciales actualizadas correctamente. Inicia sesión nuevamente.");
      setSuccessModal(true);
      setUpdateForm({ new_email: "", new_password: "" });
    } catch (err: any) {
      setMessage("❌ " + err.message);
      setSuccessModal(true);
    }
  };

  // ==========================================================
  // 🧩 UI
  // ==========================================================
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Iniciar Sesión 🔐</h2>
        <p className="subtitle">Accede con tu código de cliente o correo electrónico</p>

        <form onSubmit={handleLogin}>
          <FormInput
            label="Usuario (CI o Email)"
            name="usuario"
            value={form.usuario}
            onChange={handleChange}
            required
          />
          <FormInput
            label="Contraseña"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {error && <p className="error-msg">{error}</p>}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Verificando..." : "Entrar"}
          </button>
        </form>
      </div>

      {/* 🧩 MODAL DE ACTUALIZACIÓN */}
      {showModal && (
        <div className="modal-overlay" onClick={handleOverlayClick}>
          <div className="modal">
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            <h3>Actualiza tus credenciales ✉️</h3>
            <p>Por seguridad, cambia tu correo y contraseña antes de continuar.</p>

            <FormInput
              label="Nuevo correo"
              type="email"
              name="new_email"
              value={updateForm.new_email}
              onChange={(e) => setUpdateForm({ ...updateForm, new_email: e.target.value })}
            />

            <FormInput
              label="Nueva contraseña"
              type="password"
              name="new_password"
              value={updateForm.new_password}
              onChange={(e) => setUpdateForm({ ...updateForm, new_password: e.target.value })}
            />

            <div className="modal-actions">
              <button className="btn-primary" onClick={handleUpdate}>
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🧩 MODAL DE MENSAJE (éxito / error) */}
      {successModal && (
        <div className="modal-overlay" onClick={() => setSuccessModal(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setSuccessModal(false)}>×</button>
            <p style={{ whiteSpace: "pre-line" }}>{message}</p>
            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={() => {
                  setSuccessModal(false);
                  navigate("/auth/login");
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
