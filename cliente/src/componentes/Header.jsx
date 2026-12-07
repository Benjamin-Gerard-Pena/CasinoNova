import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContexto.js';

export default function Header() {
  const { usuario, saldo, logout } = useSesion();
  const navigate = useNavigate();

  async function cerrarSesion() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="zona_superior">
      <Link to="/" className="contenedor-marca">
        {/* En PC (más de 768 px) se usa la marca completa; en celular, solo el logo */}
        <picture>
          <source media="(min-width: 769px)" srcSet="/images/marca_casino.png" />
          <img src="/images/logo_casino.png" alt="Casino Nova, ir a Juegos" />
        </picture>
      </Link>

      <nav className="contenedor_superior">
        <NavLink to="/" className="nav-boton">Juegos</NavLink>
        <NavLink to="/historial" className="nav-boton">Historial</NavLink>
        <NavLink to="/billetera" className="nav-boton">Billetera</NavLink>
      </nav>

      <div className="contenedor-perfil">
        {usuario ? (
          <>
            <span className="saldo">Saldo: ${saldo.toLocaleString('es-CL')} CLP</span>
            <button type="button" className="boton-deposito" onClick={cerrarSesion}>Cerrar sesión</button>
          </>
        ) : (
          <Link to="/login" className="boton-perfil">
            <img src="/images/foto_perfil.png" alt="Iniciar sesión" width="44" height="44" />
          </Link>
        )}
      </div>
    </header>
  );
}
