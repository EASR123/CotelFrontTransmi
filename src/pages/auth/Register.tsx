import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormInput from "../../components/FormInput";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    COD_CLIENTE: "",
    APE_PATERNO: "",
    APE_MATERNO: "",
    NOMBRES: "",
    NOMBRE_PILA: "",
    DIRECCION: "",
    COD_DOCUMENTO: "",
    NRO_DOCUMENTO: "",
    TELEFONO_REF: "",
    SEXO: "",
    EMAIL: "",
    password: "",
    confirmar_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔁 Autocompleta el nombre de pila cuando se llenan nombres y apellidos
  useEffect(() => {
    const { APE_PATERNO, APE_MATERNO, NOMBRES } = form;
    const nombrePila = [NOMBRES, APE_PATERNO, APE_MATERNO].filter(Boolean).join(" ");
    setForm((prev) => ({ ...prev, NOMBRE_PILA: nombrePila }));
  }, [form.APE_PATERNO, form.APE_MATERNO, form.NOMBRES]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || JSON.stringify(data));
      }

      navigate("/auth/login");
    } catch (err: any) {
      setError(err.message || "Error al crear cuenta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card wide">
        <h2>Registro de Cliente 🧾</h2>
        <p className="subtitle">Completa tus datos para crear una cuenta</p>

        <form onSubmit={handleSubmit}>
          {/* Fila 1: Código y Documento */}
          <div className="form-row">
            <FormInput label="Código de Cliente" name="COD_CLIENTE" value={form.COD_CLIENTE} onChange={handleChange} required />
            <FormInput label="Código de Documento" name="COD_DOCUMENTO" value={form.COD_DOCUMENTO} onChange={handleChange} required />
          </div>

          {/* Fila 2: Apellidos */}
          <div className="form-row">
            <FormInput label="Apellido Paterno" name="APE_PATERNO" value={form.APE_PATERNO} onChange={handleChange} required />
            <FormInput label="Apellido Materno" name="APE_MATERNO" value={form.APE_MATERNO} onChange={handleChange} />
          </div>

          {/* Fila 3: Nombres */}
          <div className="form-row">
            <FormInput label="Nombres" name="NOMBRES" value={form.NOMBRES} onChange={handleChange} required />
            <FormInput label="Nombre de Pila (auto)" name="NOMBRE_PILA" value={form.NOMBRE_PILA} onChange={handleChange} readOnly />
          </div>

          {/* Fila 4: Documento y contacto */}
          <div className="form-row">
            <FormInput label="N° Documento" name="NRO_DOCUMENTO" value={form.NRO_DOCUMENTO} onChange={handleChange} />
            <FormInput label="Teléfono" name="TELEFONO_REF" value={form.TELEFONO_REF} onChange={handleChange} />
          </div>

          {/* Fila 5: Sexo y correo */}
          <div className="form-row">
            <FormInput label="Sexo (M/F)" name="SEXO" value={form.SEXO} onChange={handleChange} />
            <FormInput label="Correo Electrónico" name="EMAIL" type="email" value={form.EMAIL} onChange={handleChange} required />
          </div>

          {/* Fila 6: Dirección */}
          <FormInput label="Dirección" name="DIRECCION" value={form.DIRECCION} onChange={handleChange} required />

          {/* Fila 7: Contraseña */}
          <div className="form-row">
            <FormInput label="Contraseña" name="password" type="password" value={form.password} onChange={handleChange} required />
            <FormInput label="Confirmar Contraseña" name="confirmar_password" type="password" value={form.confirmar_password} onChange={handleChange} required />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Registrando..." : "Crear Cuenta"}
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link to="/auth/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
