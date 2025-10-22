import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Profile.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export default function Profile() {
  const { token, user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<any>({
    ...user,
    APE_PATERNO: user?.APE_PATERNO || "",
    APE_MATERNO: user?.APE_MATERNO || "",
    NOMBRES: user?.NOMBRES || "",
    DIRECCION: user?.DIRECCION || "",
    COD_DOCUMENTO: user?.COD_DOCUMENTO || "",
    NRO_DOCUMENTO: user?.NRO_DOCUMENTO || "",
    TELEFONO_REF: user?.TELEFONO_REF || "",
    SEXO: user?.SEXO || "",
    EMAIL: user?.EMAIL || "",
  });

  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState("");

  // 🔁 Cargar datos del perfil
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API}/auth/me/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setForm(data);
        }
      } catch (e) {
        console.error("Error cargando perfil", e);
      }
    };
    fetchData();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setMsg("");
    const campos = [
      "APE_PATERNO",
      "APE_MATERNO",
      "NOMBRES",
      "DIRECCION",
      "COD_DOCUMENTO",
      "NRO_DOCUMENTO",
      "TELEFONO_REF",
      "SEXO",
      "EMAIL",
    ];

    const faltantes = campos.filter((c) => !form[c]?.trim());
    if (faltantes.length > 0) {
      setMsg("⚠️ Completa todos los campos antes de guardar.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API}/auth/me/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) throw new Error(data.detail || "Error al actualizar perfil");

      login(data, token!);
      setMsg("✅ Perfil actualizado correctamente");
      setEditing(false);
    } catch (err: any) {
      setMsg(err.message || "Error al actualizar perfil");
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <h2>👤 Mi Perfil</h2>

      <form
        onSubmit={handleSave}
        className={`profile-form ${editing ? "editing" : "readonly"}`}
      >
        <div className="profile-row">
          <label>Código Cliente</label>
          <input type="text" value={form.COD_CLIENTE || ""} disabled />
        </div>

        <div className="profile-grid">
          <div>
            <label>Apellido Paterno</label>
            <input
              name="APE_PATERNO"
              value={form.APE_PATERNO}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
          <div>
            <label>Apellido Materno</label>
            <input
              name="APE_MATERNO"
              value={form.APE_MATERNO}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
        </div>

        <div className="profile-grid">
          <div>
            <label>Nombres</label>
            <input
              name="NOMBRES"
              value={form.NOMBRES}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
          <div>
            <label>Sexo (M/F)</label>
            <input
              name="SEXO"
              value={form.SEXO}
              maxLength={1}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
        </div>

        <label>Dirección</label>
        <input
          name="DIRECCION"
          value={form.DIRECCION}
          onChange={handleChange}
          disabled={!editing}
        />

        <div className="profile-grid">
          <div>
            <label>Código Documento</label>
            <input
              name="COD_DOCUMENTO"
              value={form.COD_DOCUMENTO}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
          <div>
            <label>Número Documento</label>
            <input
              name="NRO_DOCUMENTO"
              value={form.NRO_DOCUMENTO}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
        </div>

        <div className="profile-grid">
          <div>
            <label>Teléfono</label>
            <input
              name="TELEFONO_REF"
              value={form.TELEFONO_REF}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
          <div>
            <label>Correo Electrónico</label>
            <input
              type="email"
              name="EMAIL"
              value={form.EMAIL}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>
        </div>

        <div className="btn-row">
          {!editing ? (
            <>
              <button
                type="button"
                className="btn-edit"
                onClick={() => {
                  setEditing(true);
                  setMsg("");
                }}
              >
                ✏️ Editar Perfil
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/pagos")}
              >
                💳 Ver Pagos
              </button>
            </>
          ) : (
            <>
              <button type="submit" className="btn-save" disabled={loading}>
                {loading ? "Guardando..." : "💾 Guardar Cambios"}
              </button>
              <button
                type="button"
                className="btn-cancel"
                onClick={() => {
                  setEditing(false);
                  setMsg("");
                }}
              >
                ❌ Cancelar
              </button>
            </>
          )}
        </div>
      </form>

      {msg && <p className="msg">{msg}</p>}
    </div>
  );
}
