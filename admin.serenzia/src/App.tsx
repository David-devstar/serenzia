import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Registro from './pages/registro/registro';
import Dashboard from './pages/Dashboard/dashboard';
import Login from './pages/Login/login';
import RecuperacionContrasena from './pages/Recuperacioncontraseña/recuperacioncontraseña';
import Studio from './pages/studio/studio.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/registro.admin/" element={<Registro />} />
        <Route path="/panel.admin/" element={<Dashboard />} />
        <Route path="/studio/" element={<Studio />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/InicioSesion/" element={<Login />} />
        <Route path="/RecuperarClave/" element={<RecuperacionContrasena />} />
        {/* Default route redirects to /InicioSesion/ */}
        <Route path="*" element={<Navigate to="/InicioSesion/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
