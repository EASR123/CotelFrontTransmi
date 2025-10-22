import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Páginas principales
import Dashboard from "../pages/dashboard/Dashboard";
import Profile from "../pages/profile/Profile";
import Channels from "../pages/canales/Channels";
import Camaras from "../pages/camaras/Camaras";
import StreamPlayer from "../pages/streamPlayer/StreamPlayer";

// Categorías dinámicas
import CategoriaPage from "../pages/categorias/CategoriaPage";

// Auth y otros
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import NotFound from "../pages/notfound/NotFound";

// Pagos
import Pagos from "../pages/pagos/Pagos";

export default function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/*Dashboard */}
      <Route path="/" element={<Dashboard />} />
      <Route path="/dashboard" element={<Dashboard />} />

      {/*Perfil */}
      <Route path="/profile" element={user ? <Profile /> : <Navigate to="/auth/login" />}/>

      {/*Canales y Cámaras */}
      <Route path="/canales" element={user ? <Channels /> : <Navigate to="/auth/login" />}/>
      <Route path="/camaras" element={user ? <Camaras /> : <Navigate to="/auth/login" />}/>

      {/*CategoriasDinamica */}
      <Route path="/categoria/:nombreCategoria" element={user ? <CategoriaPage/> : <Navigate to="/auth/login"  />}/>

      {/*Reproductor */}
      <Route path="/stream/:id" element={user ? <StreamPlayer /> : <Navigate to="/auth/login" />}/>

      {/*Autenticación */}
      <Route path="/auth/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/auth/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
      
      {/*Pagos */}
      <Route path="/pagos" element={user ? <Pagos/> : <Navigate to="/auth/login"  />} />

      {/*Error 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
