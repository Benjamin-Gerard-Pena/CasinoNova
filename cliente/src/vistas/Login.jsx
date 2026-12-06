import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContexto.js';

// Mismos límites que en Registro.jsx
const MAX_USUARIO = 20;
const MAX_CONTRASENA = 16;

export default function Login() {
  const { login } = useSesion();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});

  useEffect(() => { document.title = 'Iniciar sesión'; }, []);

  // Cambia el mensaje de error de un solo campo y deja los demás como estaban.
  function ponerError(campo, mensaje) {
    const copia = { ...errores };
    copia[campo] = mensaje;
    setErrores(copia);
  }

  // Si el texto trae un espacio o pasa el máximo, no lo acepta y muestra el error.
  function revisarCampo(texto, campo, maximo, nombre, guardar) {
    if (texto.includes(' ')) {
      ponerError(campo, nombre + ' no puede tener espacios.');
      return;
    }
    if (texto.length > maximo) {
      ponerError(campo, nombre + ' puede tener como máximo ' + maximo + ' caracteres.');
      return;
    }
    ponerError(campo, '');
    guardar(texto);
  }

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
          <input id="usuario" type="text" value={usuario}
            onChange={(e) => revisarCampo(e.target.value, 'usuario', MAX_USUARIO, 'El usuario', setUsuario)} />
          {errores.usuario && <p className="error-campo" role="alert">{errores.usuario}</p>}

          <label htmlFor="contrasena">Contraseña:</label>
          <input id="contrasena" type="password" value={contrasena}
            onChange={(e) => revisarCampo(e.target.value, 'contrasena', MAX_CONTRASENA, 'La contraseña', setContrasena)} />
          {errores.contrasena && <p className="error-campo" role="alert">{errores.contrasena}</p>}

          {errores.general && <p className="error-campo" role="alert">{errores.general}</p>}

          <button type="submit" className="mi-botton">Iniciar sesión</button>
          <Link to="/registro" className="mi-botton">Crear cuenta</Link>
        </form>
      </div>
      <div className="imagen_inicio_sesion">
        <img src="/images/Blackjack.jpg" alt="Mesa de blackjack" />
        <img src="/images/ruleta.jpg" alt="Ruleta" />
      </div>
    </div>
  );
}
