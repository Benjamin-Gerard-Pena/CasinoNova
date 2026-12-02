import { useEffect, useState } from 'react';
import * as api from '../api/cliente.js';
import { SesionContexto } from './SesionContexto.js';

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null); // nombre del jugador o null
  const [saldo, setSaldo] = useState(0);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    api.me()
      .then((j) => { setUsuario(j.usuario); setSaldo(j.saldo); })
      .catch(() => setUsuario(null)) // sino hay sesion da 401
      .finally(() => setCargandoSesion(false));
  }, []);

  async function login(nombre, contrasena) {
    const j = await api.login(nombre, contrasena);
    setUsuario(j.usuario);
    setSaldo(j.saldo);
  }

  async function logout() {
    try {
      await api.logout();
    } finally {
      setUsuario(null);
      setSaldo(0);
    }
  }

  return (
    <SesionContexto.Provider value={{ usuario, saldo, setSaldo, cargandoSesion, login, logout }}>
      {children}
    </SesionContexto.Provider>
  );
}