import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./Pagos.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export default function Pagos() {
  const { token } = useAuth();
  const [pagos, setPagos] = useState<any[]>([]);
  const [payment, setPayment] = useState({
    monto: "",
    metodo: "",
    descripcion: "",
  });

  useEffect(() => {
    const fetchPagos = async () => {
      try {
        const res = await fetch(`${API}/pagos/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setPagos(await res.json());
      } catch (e) {
        console.error("Error al cargar pagos", e);
      }
    };
    fetchPagos();
  }, [token]);

  const handleChange = (e: any) =>
    setPayment({ ...payment, [e.target.name]: e.target.value });

  const handleAdd = async (e: any) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/pagos/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payment),
      });
      if (res.ok) {
        const nuevo = await res.json();
        setPagos([...pagos, nuevo]);
        setPayment({ monto: "", metodo: "", descripcion: "" });
      }
    } catch (err) {
      console.error("Error registrando pago", err);
    }
  };

  return (
    <div className="pagos-container">
      <h2>💳 Historial y Registro de Pagos</h2>

      <form onSubmit={handleAdd} className="pagos-form">
        <div className="form-row">
          <input
            type="number"
            name="monto"
            placeholder="Monto (Bs)"
            value={payment.monto}
            onChange={handleChange}
            required
          />
          <select
            name="metodo"
            value={payment.metodo}
            onChange={handleChange}
            required
          >
            <option value="">Método de pago</option>
            <option value="transferencia">Transferencia</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="efectivo">Efectivo</option>
          </select>
        </div>
        <input
          name="descripcion"
          placeholder="Descripción opcional"
          value={payment.descripcion}
          onChange={handleChange}
        />
        <button type="submit">💾 Registrar Pago</button>
      </form>

      <table className="pagos-table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Método</th>
            <th>Monto</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {pagos.length > 0 ? (
            pagos.map((p) => (
              <tr key={p.id}>
                <td>{new Date(p.fecha_pago).toLocaleDateString()}</td>
                <td>{p.metodo}</td>
                <td>{p.monto} Bs</td>
                <td>{p.estado}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>Sin pagos registrados</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
