import { Navigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContexto.js';
import Estado from './Estado.jsx';

export default function RutaProtegida({ children }) {
  const { usuario, cargandoSesion } = useSesion();
  if (cargandoSesion) return <Estado tipo="cargando" mensaje="Verificando sesión..." />;
  if (!usuario) return <Navigate to="/login" replace />;
  return children;
}