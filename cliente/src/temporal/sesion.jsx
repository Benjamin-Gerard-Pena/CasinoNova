// PROVISIONAL: reemplazar por el contexto de sesión de la Persona 2.
import { createContext, useContext, useState } from 'react';
import { login as loginApi } from '../data/datosPrueba.js';

const Sesion = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [saldo, setSaldo] = useState(0);

  async function login(nombre, contrasena) {
    const r = await loginApi(nombre, contrasena);
    setUsuario(r.usuario);
    setSaldo(r.saldo);
  }

  function logout() {
    setUsuario(null);
  }

  return (
    <Sesion.Provider value={{ usuario, saldo, setSaldo, login, logout }}>{children}</Sesion.Provider>
  );
}

export function useSesion() {
  return useContext(Sesion);
}
