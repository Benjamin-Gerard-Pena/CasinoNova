import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registro } from '../data/datosPrueba.js';

export default function Registro() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [errores, setErrores] = useState({});

  useEffect(() => { document.title = 'Crear cuenta'; }, []);

  async function enviar(e) {
    e.preventDefault();
    const nuevos = {};
    if (usuario.length < 3 || usuario.length > 20 || usuario.includes(' ')) {
      nuevos.usuario = 'El usuario debe tener entre 3 y 20 caracteres, sin espacios.';
    }
    if (contrasena.length < 6) nuevos.contrasena = 'La contraseña debe tener al menos 6 caracteres.';
    if (confirmar !== contrasena) nuevos.confirmar = 'Las contraseñas no coinciden.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    try {
      await registro(usuario, contrasena);
      navigate('/login');
    } catch (err) {
      setErrores({ usuario: err.message });
    }
  }

  return (
    <div className="contenedor-sesion">
      <div className="formulario_inicio_sesion">
        <h1>Crear cuenta</h1>
        <form onSubmit={enviar} noValidate>
          <label htmlFor="usuario">Usuario:</label>
          <input id="usuario" type="text" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
          {errores.usuario && <p className="error-campo">{errores.usuario}</p>}

          <label htmlFor="contrasena">Contraseña:</label>
          <input id="contrasena" type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
          {errores.contrasena && <p className="error-campo">{errores.contrasena}</p>}

          <label htmlFor="confirmar">Confirmar contraseña:</label>
          <input id="confirmar" type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />
          {errores.confirmar && <p className="error-campo">{errores.confirmar}</p>}

          <button type="submit" className="mi-botton">Crear cuenta</button>
          <Link to="/login">Ya tengo cuenta</Link>
        </form>
      </div>
    </div>
  );
}
