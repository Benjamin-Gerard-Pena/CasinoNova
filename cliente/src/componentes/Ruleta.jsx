import { useEffect, useRef, useState } from 'react';
import { crearPartida } from '../api/cliente.js';
import { useSesion } from '../context/SesionContexto.js';

// ---------------------------------------------------------------------------
// Reglas de la ruleta (europea: números del 0 al 36, un solo cero)
// ---------------------------------------------------------------------------

// Números rojos de una ruleta real. El 0 es verde y el resto son negros.
const ROJOS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

// Pagos (los calcula el servidor en servidor/config/juegos.js):
// color acertado x2, número acertado x36. El 0 es verde.

// Devuelve 'rojo', 'negro' o 'verde' según el número (solo para pintar el tablero).
function colorDe(numero) {
  if (numero === 0) return 'verde';
  return ROJOS.includes(numero) ? 'rojo' : 'negro';
}

// Número al azar entre 0 y 36. Solo se usa para la animación:
// el número ganador de verdad lo sortea el servidor.
function numeroAnimacion() {
  return Math.floor(Math.random() * 37);
}

// Arreglo [1, 2, ..., 36] para dibujar el tablero.
const NUMEROS = [];
for (let i = 1; i <= 36; i++) {
  NUMEROS.push(i);
}

// Espera la cantidad de milisegundos indicada (se usa para que la animación dure un mínimo).
function esperar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

// ---------------------------------------------------------------------------
// Componente
// ---------------------------------------------------------------------------
export default function Ruleta({ juego }) {
  const { saldo, setSaldo } = useSesion();

  const [apuesta, setApuesta] = useState('');
  const [eleccion, setEleccion] = useState('rojo'); // 'rojo' | 'negro' | número
  const [girando, setGirando] = useState(false);
  const [numeroVisible, setNumeroVisible] = useState(null); // número que muestra la "bola"
  const [resultado, setResultado] = useState(null); // partida que devuelve la API
  const [error, setError] = useState('');

  // Guardamos el id del intervalo de la animación para poder detenerlo.
  const intervaloRef = useRef(null);

  // Si el usuario sale de la página mientras gira, limpiamos el intervalo.
  useEffect(() => {
    return () => clearInterval(intervaloRef.current);
  }, []);

  async function jugar(e) {
    e.preventDefault();
    setError('');
    setResultado(null);

    // 1. Validar la apuesta en el cliente (el servidor vuelve a validar).
    const valor = Number(apuesta);
    if (!Number.isInteger(valor) || valor < juego.minBet || valor > juego.maxBet) {
      setError(`La apuesta debe ser un número entero entre ${juego.minBet.toLocaleString('es-CL')} y ${juego.maxBet.toLocaleString('es-CL')}.`);
      return;
    }
    if (valor > saldo) {
      setError('No tienes saldo suficiente. Puedes depositar en la Billetera.');
      return;
    }

    // 2. Animación: mostramos números al azar mientras esperamos al servidor.
    setGirando(true);
    intervaloRef.current = setInterval(() => setNumeroVisible(numeroAnimacion()), 80);
    const esperaMinima = esperar(1500); // que gire al menos 1,5 s

    // 3. El servidor sortea el número, calcula el premio, guarda la Partida
    //    y descuenta/abona el saldo. Nosotros solo enviamos la elección.
    try {
      const r = await crearPartida({ juegoId: juego.id, apuesta: valor, eleccion: eleccion });
      await esperaMinima; // si el servidor respondió antes de 1,5 s, esperamos lo que falta
      clearInterval(intervaloRef.current);
      setNumeroVisible(r.numero); // número que sorteó el servidor
      setSaldo(r.saldo); // actualiza el saldo del header
      setResultado(r.partida);
    } catch (err) {
      clearInterval(intervaloRef.current);
      setNumeroVisible(null);
      setError(err.message);
    } finally {
      setGirando(false);
    }
  }

  // Texto legible de la elección actual.
  let textoEleccion = eleccion;
  if (typeof eleccion === 'number') {
    textoEleccion = 'número ' + eleccion;
  }

  // Clases de la "bola": color del número que se ve y si está girando.
  let claseBola = 'ruleta-bola';
  if (numeroVisible !== null) {
    claseBola += ' color-' + colorDe(numeroVisible);
  }
  if (girando) {
    claseBola += ' girando';
  }

  return (
    <div className="juego">
      {/* "Bola": muestra el número que va saliendo */}
      <div className={claseBola} aria-live="polite">
        {numeroVisible !== null ? numeroVisible : '?'}
      </div>

      {/* Tablero: se puede hacer clic en un número para apostarle */}
      <div className="ruleta-tablero" role="group" aria-label="Tablero de la ruleta">
        <button type="button" disabled={girando}
          className={`casilla color-verde cero ${eleccion === 0 ? 'elegida' : ''} ${numeroVisible === 0 && !girando ? 'ganadora' : ''}`}
          onClick={() => setEleccion(0)}>0</button>
        {NUMEROS.map((n) => (
          <button key={n} type="button" disabled={girando}
            className={`casilla color-${colorDe(n)} ${eleccion === n ? 'elegida' : ''} ${numeroVisible === n && !girando ? 'ganadora' : ''}`}
            onClick={() => setEleccion(n)}>{n}</button>
        ))}
      </div>

      <div className="ruleta-colores">
        <button type="button" disabled={girando}
          className={`casilla-color color-rojo ${eleccion === 'rojo' ? 'elegida' : ''}`}
          onClick={() => setEleccion('rojo')}>Rojo (x2)</button>
        <button type="button" disabled={girando}
          className={`casilla-color color-negro ${eleccion === 'negro' ? 'elegida' : ''}`}
          onClick={() => setEleccion('negro')}>Negro (x2)</button>
      </div>
      <p>Pleno a un número paga x36. El 0 es verde: con rojo o negro pierdes.</p>

      <form onSubmit={jugar} noValidate className="juego-form">
        <label htmlFor="apuesta-ruleta">
          Apuesta (${juego.minBet.toLocaleString('es-CL')} a ${juego.maxBet.toLocaleString('es-CL')}):
        </label>
        <input id="apuesta-ruleta" type="text" inputMode="numeric" value={apuesta}
          disabled={girando} onChange={(e) => setApuesta(e.target.value)} />
        <button type="submit" className="mi-botton" disabled={girando}>
          {girando ? 'Girando...' : `Girar (apostar a ${textoEleccion})`}
        </button>
      </form>

      {error && <p className="error-campo" role="alert">{error}</p>}

      {resultado && (
        <div role="status" className={`juego-resultado ${resultado.resultado === 'GANADO' ? 'gano' : 'perdio'}`}>
          <p>Salió el <strong>{resultado.numero}</strong> ({resultado.color}).</p>
          <p>
            {resultado.resultado === 'GANADO'
              ? `¡Ganaste! Premio: $${resultado.premio.toLocaleString('es-CL')} CLP`
              : `Perdiste $${resultado.apuesta.toLocaleString('es-CL')} CLP`}
          </p>
        </div>
      )}
    </div>
  );
}
