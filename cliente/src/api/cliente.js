// comunicacion express
const BASE = import.meta.env.VITE_API_URL || '';

async function pedir(ruta, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api${ruta}`, {
      method,
      credentials: 'include', // envio de la cookie sesion
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }

  if (res.status === 204) return null;

  const datos = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(datos.error || `Error ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return datos;
}

export async function registro(usuario, contrasena) {
  const d = await pedir('/auth/registro', { method: 'POST', body: { usuario, contrasena } });
  return d.usuario;
}

export async function login(usuario, contrasena) {
  const d = await pedir('/auth/login', { method: 'POST', body: { usuario, contrasena } });
  return d.usuario; // { _id, usuario, saldo }
}

export async function me() {
  const d = await pedir('/auth/me');
  return d.usuario;
}

export function logout() {
  return pedir('/auth/logout', { method: 'POST' });
}

export async function depositar(monto) {
  return pedir('/jugador/deposito', { method: 'POST', body: { monto } }); // { saldo }
}

export async function listarPartidas() {
  const d = await pedir('/partidas');
  return d.partidas; // la vista espera un arreglo
}

export async function crearPartida(datos) {
  return pedir('/partidas', { method: 'POST', body: datos }); // { partida, saldo }
}

export async function editarPartida(id, cambios) {
  const d = await pedir(`/partidas/${id}`, { method: 'PATCH', body: cambios });
  return d.partida;
}

export function eliminarPartida(id) {
  return pedir(`/partidas/${id}`, { method: 'DELETE' });
}
export function iniciarDino(apuesta) {
  return pedir('/partidas/dino/iniciar', { method: 'POST', body: { apuesta } });
}

export function finalizarDino(retiro) {
  return pedir('/partidas/dino/finalizar', { method: 'POST', body: { retiro } });
}

// Blackjack: el mazo y las manos viven en la sesión del servidor.
export function iniciarBlackjack(apuesta) {
  return pedir('/partidas/blackjack/iniciar', { method: 'POST', body: { apuesta } });
}

export function pedirCartaBlackjack() {
  return pedir('/partidas/blackjack/pedir', { method: 'POST' });
}

export function plantarseBlackjack() {
  return pedir('/partidas/blackjack/plantarse', { method: 'POST' });
}
