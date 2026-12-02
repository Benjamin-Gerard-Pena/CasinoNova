import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContexto.js';

export default function Header({ busqueda, onBusqueda }) {
  const { usuario, saldo, logout } = useSesion();
  const navigate = useNavigate();

  async function cerrarSesion() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="zona_superior">
      <div className="contenedor-marca">
        <Link to="/">
          <img src="/images/marca_casino.jpeg" alt="Logo Casino Nova" height="100" width="200" />
        </Link>
      </div>

      <div>
        <label htmlFor="barra">Ingrese para buscar:</label>
        <input
          type="search"
          className="barra"
          id="barra"
          placeholder="Buscar..."
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
        />
        <nav className="contenedor_superior">
          <NavLink to="/" className="nav-boton">Juegos</NavLink>
          <NavLink to="/historial" className="nav-boton">Historial</NavLink>
          <NavLink to="/billetera" className="nav-boton">Billetera</NavLink>
        </nav>
      </div>

      <div className="contenedor-perfil">
        {usuario ? (
          <>
            <span className="saldo">Saldo: ${saldo.toLocaleString('es-CL')} CLP</span>
            <button type="button" className="boton-deposito" onClick={cerrarSesion}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <Link to="/login" className="boton-deposito">Iniciar sesión</Link>
        )}
      </div>
    </header>
  );
}
