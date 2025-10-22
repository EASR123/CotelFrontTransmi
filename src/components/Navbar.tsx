import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/" className="logo">COTEL OTT</Link>
      </div>

      <nav className="navbar-right">
        {!user ? (
          <>
            <Link to="/auth/login" className="nav-btn">Iniciar Sesión</Link>
            <Link to="/auth/register" className="nav-btn">Registrarse</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" className="nav-btn">Inicio</Link>
            <Link to="/canales" className="nav-btn">Lista Canales</Link>
            <Link to="/camaras" className="nav-btn">Cámaras</Link>
            <Link to="/categoria/CANALES%20LOCALES" className="nav-btn">Canales</Link>
            <Link to="/profile" className="nav-btn">Perfil</Link>
            <button onClick={logout} className="nav-btn logout">Salir</button>
          </>
        )}
      </nav>
    </header>
  );
}
