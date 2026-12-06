import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registro } from '../api/cliente.js';

// Límites de los campos (el servidor valida lo mismo en servidor/routes/auth.js)
const MIN_USUARIO = 3;
const MAX_USUARIO = 20;
const MIN_CONTRASENA = 6;
const MAX_CONTRASENA = 16;

export default function Registro() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [errores, setErrores] = useState({});

  useEffect(() => { document.title = 'Crear cuenta'; }, []);

  // Cambia el mensaje de error de un solo campo y deja los demás como estaban.
  function ponerError(campo, mensaje) {
    const copia = { ...errores };
    copia[campo] = mensaje;
    setErrores(copia);
  }

  // Revisa lo que se escribe en un campo: si trae un espacio o pasa el máximo,
  // no lo acepta y muestra el error; si está bien, lo guarda y quita el error.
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
    if (usuario.length < MIN_USUARIO || usuario.length > MAX_USUARIO) {
      nuevos.usuario = 'El usuario debe tener entre ' + MIN_USUARIO + ' y ' + MAX_USUARIO + ' caracteres, sin espacios.';
    }
    if (contrasena.length < MIN_CONTRASENA || contrasena.length > MAX_CONTRASENA) {
      nuevos.contrasena = 'La contraseña debe tener entre ' + MIN_CONTRASENA + ' y ' + MAX_CONTRASENA + ' caracteres.';
    }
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
          <input id="usuario" type="text" value={usuario}
            onChange={(e) => revisarCampo(e.target.value, 'usuario', MAX_USUARIO, 'El usuario', setUsuario)} />
          {errores.usuario && <p className="error-campo" role="alert">{errores.usuario}</p>}

          <label htmlFor="contrasena">Contraseña:</label>
          <input id="contrasena" type="password" value={contrasena}
            onChange={(e) => revisarCampo(e.target.value, 'contrasena', MAX_CONTRASENA, 'La contraseña', setContrasena)} />
          {errores.contrasena && <p className="error-campo" role="alert">{errores.contrasena}</p>}

          <label htmlFor="confirmar">Confirmar contraseña:</label>
          <input id="confirmar" type="password" value={confirmar}
            onChange={(e) => revisarCampo(e.target.value, 'confirmar', MAX_CONTRASENA, 'La contraseña', setConfirmar)} />
          {errores.confirmar && <p className="error-campo" role="alert">{errores.confirmar}</p>}

          <button type="submit" className="mi-botton">Crear cuenta</button>
          <Link to="/login" className="mi-botton">Ya tengo cuenta</Link>
        </form>
      </div>
    </div>
  );
}
