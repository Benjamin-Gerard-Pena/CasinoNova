import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContexto.js';

export default function Login() {
  const { login } = useSesion();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});

  useEffect(() => { document.title = 'Iniciar sesión'; }, []);

  async function enviar(e) {
    e.preventDefault();
    const nuevos = {};
    if (usuario.trim().length < 3) nuevos.usuario = 'El usuario debe tener al menos 3 caracteres.';
    if (contrasena === '') nuevos.contrasena = 'Escribe tu contraseña.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    try {
      await login(usuario.trim(), contrasena);
      navigate('/');
    } catch (err) {
      setErrores({ general: err.message });
    }
  }

  return (
    <div className="contenedor-sesion">
      <div className="formulario_inicio_sesion">
        <h1>Inicia sesión</h1>
        <form onSubmit={enviar} noValidate>
          <label htmlFor="usuario">Usuario:</label>
          <input id="usuario" type="text" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
          {errores.usuario && <p className="error-campo">{errores.usuario}</p>}

          <label htmlFor="contrasena">Contraseña:</label>
          <input id="contrasena" type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
          {errores.contrasena && <p className="error-campo">{errores.contrasena}</p>}

          {errores.general && <p className="error-campo">{errores.general}</p>}

          <button type="submit" className="mi-botton">Iniciar sesión</button>
          <Link to="/registro">Crear cuenta</Link>
        </form>
      </div>
      <div className="imagen_inicio_sesion">
        <img src="/images/Blackjack.jpg" alt="Mesa de blackjack" />
        <img src="/images/ruleta.jpg" alt="Ruleta" />
      </div>
    </div>
  );
}
