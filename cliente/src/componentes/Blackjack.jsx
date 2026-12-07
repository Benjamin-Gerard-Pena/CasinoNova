import { useState } from 'react';
import { iniciarBlackjack, pedirCartaBlackjack, plantarseBlackjack } from '../api/cliente.js';
import { useSesion } from '../context/SesionContexto.js';

// El mazo, las manos y quién gana se deciden en el servidor
// (servidor/routes/partidas.js). Este componente solo muestra lo que responde.

// Dibuja una carta. Si oculta es true, se ve el reverso.
function Carta({ carta, oculta }) {
  if (oculta) {
    return <div className="carta reverso" aria-label="Carta oculta" />;
  }
  let clase = 'carta';
  if (carta.palo === '♥' || carta.palo === '♦') {
    clase = 'carta roja';
  }
  return (
    <div className={clase} aria-label={carta.valor + ' de ' + carta.palo}>
      <span>{carta.valor}</span>
      <span className="palo">{carta.palo}</span>
    </div>
  );
}

export default function Blackjack({ juego }) {
  const { saldo, setSaldo } = useSesion();

  const [apuesta, setApuesta] = useState('');
  const [manoJugador, setManoJugador] = useState([]);
  const [puntosJugador, setPuntosJugador] = useState(0);
  const [manoCasa, setManoCasa] = useState([]);
  const [puntosCasa, setPuntosCasa] = useState(0);
  // fase: 'apostando' (antes de repartir) | 'jugando' (turno del jugador) | 'terminado'
  const [fase, setFase] = useState('apostando');
  const [mensaje, setMensaje] = useState('');
  const [partida, setPartida] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  // Muestra el resultado final que manda el servidor (respuesta 201).
  function mostrarFinal(r) {
    setManoJugador(r.manoJugador);
    setPuntosJugador(r.puntosJugador);
    setManoCasa(r.manoCasa);
    setPuntosCasa(r.puntosCasa);
    setMensaje(r.mensaje);
    setPartida(r.partida);
    setSaldo(r.saldo);
    setFase('terminado');
  }

  // Mientras se juega, el servidor manda solo la primera carta de la casa.
  function mostrarTurno(r) {
    setManoJugador(r.manoJugador);
    setPuntosJugador(r.puntosJugador);
    setManoCasa([r.cartaCasa]);
    setFase('jugando');
  }

  // Botón "Repartir": valida la apuesta y pide al servidor que reparta.
  async function repartir(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setPartida(null);

    const valor = Number(apuesta);
    if (!Number.isInteger(valor) || valor < juego.minBet || valor > juego.maxBet) {
      setError('La apuesta debe ser un número entero entre ' + juego.minBet.toLocaleString('es-CL') +
        ' y ' + juego.maxBet.toLocaleString('es-CL') + '.');
      return;
    }
    if (valor > saldo) {
      setError('No tienes saldo suficiente. Puedes depositar en la Billetera.');
      return;
    }

    setCargando(true);
    try {
      const r = await iniciarBlackjack(valor);
      if (r.partida) {
        // Alguien tuvo Blackjack con las 2 primeras cartas: la mano ya terminó.
        mostrarFinal(r);
      } else {
        setSaldo(r.saldo); // ya se descontó la apuesta
        mostrarTurno(r);
      }
    } catch (err) {
      if (err.message === 'Ya tienes una mano en juego') {
        // Quedó una mano sin terminar (por ejemplo, se recargó la página):
        // se cierra plantándose para no perder esa apuesta.
        await plantarse();
        setError('Tenías una mano sin terminar y se cerró plantándote. Puedes repartir de nuevo.');
      } else {
        setError(err.message);
      }
    } finally {
      setCargando(false);
    }
  }

  // Botón "Pedir carta"
  async function pedirCarta() {
    setError('');
    setCargando(true);
    try {
      const r = await pedirCartaBlackjack();
      if (r.partida) {
        mostrarFinal(r); // se pasó de 21
      } else {
        mostrarTurno(r);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  // Botón "Plantarse": juega la casa en el servidor y se guarda la partida.
  async function plantarse() {
    setError('');
    setCargando(true);
    try {
      const r = await plantarseBlackjack();
      mostrarFinal(r);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  const hayMano = manoJugador.length > 0;

  let textoCasa = 'Casa';
  if (fase === 'terminado') {
    textoCasa = 'Casa (' + puntosCasa + ')';
  }

  let textoBoton = 'Repartir';
  if (cargando) {
    textoBoton = 'Repartiendo...';
  } else if (hayMano) {
    textoBoton = 'Jugar otra mano';
  }

  let claseResultado = 'juego-resultado perdio';
  if (partida && partida.resultado === 'GANADO') {
    claseResultado = 'juego-resultado gano';
  } else if (partida && partida.resultado === 'EMPATE') {
    claseResultado = 'juego-resultado empate';
  }

  return (
    <div className="juego">
      {hayMano && (
        <div className="bj-mesa">
          <div className="bj-mano">
            <h2>{textoCasa}</h2>
            <div className="bj-cartas">
              {manoCasa.map((c, i) => <Carta key={i} carta={c} />)}
              {/* Mientras se juega, la segunda carta de la casa va boca abajo */}
              {fase === 'jugando' && <Carta oculta={true} />}
            </div>
          </div>
          <div className="bj-mano">
            <h2>Tú ({puntosJugador})</h2>
            <div className="bj-cartas">
              {manoJugador.map((c, i) => <Carta key={i} carta={c} />)}
            </div>
          </div>
        </div>
      )}

      {fase === 'jugando' && (
        <div className="bj-acciones">
          <button type="button" className="mi-botton" onClick={pedirCarta} disabled={cargando}>Pedir carta</button>
          <button type="button" className="mi-botton" onClick={plantarse} disabled={cargando}>Plantarse</button>
        </div>
      )}

      {fase !== 'jugando' && (
        <form onSubmit={repartir} noValidate className="juego-form">
          <label htmlFor="apuesta-bj">
            Apuesta (${juego.minBet.toLocaleString('es-CL')} a ${juego.maxBet.toLocaleString('es-CL')}):
          </label>
          <input id="apuesta-bj" type="text" inputMode="numeric" value={apuesta}
            disabled={cargando} onChange={(e) => setApuesta(e.target.value)} />
          <button type="submit" className="mi-botton" disabled={cargando}>{textoBoton}</button>
        </form>
      )}

      {error && <p className="error-campo" role="alert">{error}</p>}

      {fase === 'terminado' && partida && (
        <div role="status" className={claseResultado}>
          <p>{mensaje}</p>
          <p>Premio: ${partida.premio.toLocaleString('es-CL')} CLP</p>
        </div>
      )}
    </div>
  );
}
