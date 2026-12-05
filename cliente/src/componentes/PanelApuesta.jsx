import {useRef, useState} from "react";
import {crearPartida} from '../api/cliente.js';
import {useSesion} from '../context/SesionContexto.js';

export default function PanelApuesta({juego}) {
  const {setSaldo} = useSesion();
  const iframeRef = useRef(null);
  const [apuesta, setApuesta] = useState('');
  const [eleccion, setEleccion] = useState('rojo');
  const [objetivoDino, setObjetivoDino] = useState('2.00');
  const [lineasSlots, setLineasSlots] = useState('9');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const numeros = [];
  for (let i=0; i<=36; i++){ numeros.push(i); }
  
  async function enviar(e) {
    e.preventDefault();
    const valor = Number(apuesta);
    if (!Number.isInteger(valor) || valor < juego.minBet || valor > juego.maxBet) {
        setError(`La apuesta debe ser un número entero entre ${juego.minBet} y ${juego.maxBet}`);
        return;
    }

    let eleccionEnviar= eleccion;
    if(juego.id === 'ruleta'){
        if (eleccion != 'rojo' && eleccion != 'negro') {
            eleccionEnviar= Number(eleccion);
        }
    } else if (juego.id === 'dino') {
        eleccionEnviar = Number(objetivoDino);
        if (!Number.isFinite(eleccionEnviar) || eleccionEnviar < 1.01 || eleccionEnviar > 100) {
            setError('el multiplicador objetivo debe ser entre 1.01 y 100')
            return;
        }
    } else if (juego.id === 'slots'){
            eleccionEnviar= Number(lineasSlots);
    }

    setCargando(true);
    setError('');
    setResultado(null);
    try {
        const r= await crearPartida({juegoId: juego.id, apuesta: valor, eleccion: eleccionEnviar});
        setSaldo(r.saldo);
        setResultado(r);
        if(iframeRef.current?.contentWindow){
            if(juego.id === 'dino'){
                iframeRef.current.contentWindow.postMessage({
                    tipo: 'JUGAR_DINO_API',
                    crashPoint: r.crashPoint,
                    objetivo: eleccionEnviar,
                    apuesta: valor,
                    premio: r.partida.premio
                }, window.location.origin);
            }
            else if(juego.id === 'slots'){
                iframeRef.current.contentWindow.postMessage({
                    tipo: 'GIRAR_SLOTS_API',
                    grid: r.grid,
                    lineas: r.lineas,
                    apuesta: valor,
                    premio: r.partida.premio
                }, window.location.origin);
            }
        }
    }
    catch(err) {
        setError(err.message);
    }
    finally {
        setCargando(false);
    }
}

return (
    <div className="panel-apuesta">
        {juego.id === 'dino' && (
            <iframe
                ref={iframeRef}
                src="/juegos/casino_crash_dino_game.html"
                title="Dino Crash"
                className="frame-juego-react"
            />
        )}
        {juego.id === 'slots' && (
            <iframe
                ref={iframeRef}
                src="/juegos/slots.html"
                title="Slots Nova"
                className="frame-juego-react"
            />
        )}
      <form onSubmit={enviar} noValidate>
        <label htmlFor="apuesta">
          Apuesta ({juego.minBet.toLocaleString('es-CL')} a {juego.maxBet.toLocaleString('es-CL')}):
        </label>{' '}
        <input id="apuesta" type="text" value={apuesta} onChange={(e) => setApuesta(e.target.value)} />

          {juego.id === 'ruleta' && (
              <>
                  <label htmlFor="eleccion">Eleccion:</label>{''}
                  <select id="eleccion" value={eleccion} onChange={(e) => setEleccion(e.target.value)}>
                      <option value="rojo">Rojo</option>
                      <option value="negro">Negro</option>
                      {numeros.map((n) => (
                          <option key={n} value={n}>{n}</option>
                      ))}
                  </select>
              </>
          )}
          {juego.id === 'dino' && (
              <>
              <label htmlFor="objetivo">Multiplicador objetivo (1.01 a 100)</label>{''}
                  <input id="objetivo" type="number" step="0.01" value={objetivoDino} onChange={(e) => setObjetivoDino(e.target.value)} />{''}
              </>
          )}
          {juego.id === 'slots' && (
              <>
                  <label htmlFor="lineas">Líneas:</label>{' '}
                  <select id="lineas" value={lineasSlots} onChange={(e) => setLineasSlots(e.target.value)}>
                      <option value="1">1 línea</option>
                      <option value="3">3 líneas</option>
                      <option value="5">5 líneas</option>
                      <option value="9">9 líneas</option>
                  </select>{' '}
              </>
          )}

        <button type="submit" className="mi-botton" disabled={cargando}>
          {cargando ? 'Jugando...' : 'Apostar'}
        </button>
      </form>

      {error && <p className="error-campo" role="alert">{error}</p>}

      {resultado && (
        <div role="status">
            {juego.id === 'ruleta' && <p> salio el numero: {resultado.numero}({resultado.color})</p>}
            {juego.id === 'dino' && <p> El meteorito cayo en: {resultado.crashPoint}x</p>}
            {juego.id === 'slots' && resultado.grid && (
                <div className="grilla-slots">
                    {[0, 1, 2].map((fila) =>
                        [0, 1, 2, 3, 4].map((col) => (
                            <div key={`${col}-${fila}`} className="celda-slot">
                            {resultado.grid[col][fila]}
                        </div>
                    ))
            )}
        </div>
      )}
            <p>Multiplicador: {resultado.partida.multiplicador}x</p>
            <p>Resultado: {resultado.partida.resultado}</p>
            <p>Premio: ${resultado.partida.premio.toLocaleString('es-CL')} CLP</p>
      </div>
)}
</div>
);
}