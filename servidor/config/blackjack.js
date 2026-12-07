// ---------------------------------------------------------------------------
// Reglas del Blackjack
// ---------------------------------------------------------------------------
// - Gana quien quede más cerca de 21 sin pasarse.
// - J, Q y K valen 10. El As vale 11, o 1 si con 11 te pasas de 21.
// - Blackjack = As + carta de 10 con las 2 primeras cartas: paga x2,5.
// - Ganar normal paga x2. Empate devuelve la apuesta (x1). Perder = x0.
// - La casa pide carta hasta tener 17 o más.
// ---------------------------------------------------------------------------
const PALOS = ['♠', '♥', '♦', '♣'];
const VALORES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// Crea un mazo de 52 cartas y lo baraja (algoritmo Fisher-Yates).
export function crearMazo() {
  const mazo = [];
  for (const palo of PALOS) {
    for (const valor of VALORES) {
      mazo.push({ palo, valor });
    }
  }
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temporal = mazo[i];
    mazo[i] = mazo[j];
    mazo[j] = temporal;
  }
  return mazo;
}

// Suma los puntos de una mano, contando los Ases como 11 o 1 según convenga.
export function puntos(mano) {
  let total = 0;
  let ases = 0;
  for (const carta of mano) {
    if (carta.valor === 'A') {
      total += 11;
      ases++;
    } else if (['J', 'Q', 'K'].includes(carta.valor)) {
      total += 10;
    } else {
      total += Number(carta.valor);
    }
  }
  // Mientras nos pasemos de 21, convertimos un As de 11 a 1 (restamos 10).
  while (total > 21 && ases > 0) {
    total -= 10;
    ases--;
  }
  return total;
}

export function esBlackjack(mano) {
  return mano.length === 2 && puntos(mano) === 21;
}

// Decide el resultado final. Devuelve el multiplicador y un mensaje.
export function decidir(jugador, casa) {
  const pj = puntos(jugador);
  const pc = puntos(casa);
  if (pj > 21) return { multiplicador: 0, mensaje: `Te pasaste con ${pj}. Gana la casa.` };
  if (esBlackjack(jugador) && esBlackjack(casa)) return { multiplicador: 1, mensaje: 'Ambos tienen Blackjack. Empate.' };
  if (esBlackjack(jugador)) return { multiplicador: 2.5, mensaje: '¡Blackjack! Pago x2,5.' };
  if (esBlackjack(casa)) return { multiplicador: 0, mensaje: 'La casa tiene Blackjack.' };
  if (pc > 21) return { multiplicador: 2, mensaje: `La casa se pasó con ${pc}. ¡Ganaste!` };
  if (pj > pc) return { multiplicador: 2, mensaje: `${pj} contra ${pc}. ¡Ganaste!` };
  if (pj === pc) return { multiplicador: 1, mensaje: `Empate a ${pj}. Recuperas tu apuesta.` };
  return { multiplicador: 0, mensaje: `${pj} contra ${pc}. Gana la casa.` };
}