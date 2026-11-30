// DATOS DE PRUEBA (Fase 1). Se borra en la Fase 2.
// Mismos nombres que tendrán las funciones de api/cliente.js.
export const usuarioFalso = { usuario: 'demo', saldo: 100000 };

let partidas = [
  { _id: '1', juegoId: 'ruleta', apuesta: 5000, premio: 10000, resultado: 'GANADO', fecha: '2026-11-27T21:15:00Z', comentario: 'Salió el rojo' },
  { _id: '2', juegoId: 'blackjack', apuesta: 20000, premio: 0, resultado: 'PERDIDO', fecha: '2026-11-28T01:40:00Z', comentario: '' },
  { _id: '3', juegoId: 'slots', apuesta: 10000, premio: 10000, resultado: 'EMPATE', fecha: '2026-11-28T18:05:00Z', comentario: '' },
];
let saldo = usuarioFalso.saldo;

export async function login(usuario, contrasena) {
  if (contrasena === 'incorrecta') throw new Error('Usuario o contraseña incorrectos');
  return { usuario, saldo };
}

export async function registro(usuario) {
  if (usuario === 'admin') throw new Error('Ese usuario ya existe');
  return { usuario };
}

export async function listarPartidas() {
  return [...partidas];
}

export async function editarPartida(id, cambios) {
  partidas = partidas.map((p) => (p._id === id ? { ...p, ...cambios } : p));
  return partidas.find((p) => p._id === id);
}

export async function eliminarPartida(id) {
  partidas = partidas.filter((p) => p._id !== id);
}

export async function depositar(monto) {
  saldo += monto;
  return { saldo };
}
