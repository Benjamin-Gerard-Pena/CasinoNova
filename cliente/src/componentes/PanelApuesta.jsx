import { useEffect, useRef, useState } from "react";
import {crearPartida, iniciarDino, finalizarDino} from '../api/cliente.js';
import {useSesion} from '../context/SesionContexto.js';

export default function PanelApuesta({juego}) {
  const {setSaldo} = useSesion();
  const iframeRef = useRef(null);
  const resultadoPendienteRef = useRef(null);
  useEffect(() => {
      function alRecibirMensaje(event){
          if(event.origin !== window.location.origin) return;
          if(event.data?.tipo === 'ANIMACION_TERMINADA' && resultadoPendienteRef.current){
              const r = resultadoPendienteRef.current;
              resultadoPendienteRef.current = null;
              setSaldo(r.saldo);
              setResultado(r)
              setCargando(false);
          } else if(event.data?.tipo === 'DINO_RECLAMADO'){
              setDinoCorriendo(false);
              finalizarDino(event.data.retiro)
                  .then((r) =>{setSaldo(r.saldo); setResultado(r);})
                  .catch((err) =>setError(err.message))
                  .finally(() => setCargando(false));
          } else if(event.data?.tipo === 'DINO_IMPACTO'){
              setDinoCorriendo(false);
              if(!event.data.yaReclamo){
                  finalizarDino(0)
                      .then((r) =>{setSaldo(r.saldo); setResultado(r);})
                  .catch((err) =>setError(err.message))
                  .finally(() => setCargando(false));
              } else {
              setCargando(false);
          }
      }
  }
      window.addEventListener('message', alRecibirMensaje);
      return () => window.removeEventListener('message', alRecibirMensaje);
  }, [setSaldo]);
  const [apuesta, setApuesta] = useState('');
  const [eleccion, setEleccion] = useState('rojo');
  const [objetivoDino, setObjetivoDino] = useState('2.00');
  const [lineasSlots, setLineasSlots] = useState('9');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [dinoCorriendo, setDinoCorriendo] = useState(false);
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
    } else if (juego.id === 'slots') {
            eleccionEnviar= Number(lineasSlots);
    }

    setCargando(true);
    setError('');
    setResultado(null);
    try {
        if(juego.id === 'dino'){
            const r = await iniciarDino(valor);
            setSaldo(r.saldo);
            setDinoCorriendo(true);
            iframeRef.current?.contentWindow?.postMessage({
                tipo: 'JUGAR_DINO_API',
                crashPoint: r.crashPoint,
                apuesta: valor
            }, window.location.origin);
            return;
        }
        const r= await crearPartida({juegoId: juego.id, apuesta: valor, eleccion: eleccionEnviar});
            if(juego.id === 'slots' && iframeRef.current?.contentWindow){
                resultadoPendienteRef.current = r;
                iframeRef.current.contentWindow.postMessage({
                    tipo: 'GIRAR_SLOTS_API',
                    grid: r.grid,
                    lineas: r.lineas,
                    apuesta: valor,
                    premio: r.partida.premio
                }, window.location.origin);
                return;
            }
            setSaldo(r.saldo);
            setResultado(r);
            setCargando(false);
        } catch (err) {
            if (err.message === 'Ya tienes una partida de Dino en juego') {
                // Quedó una partida sin terminar (por ejemplo, se recargó la página):
                // se cierra como perdida para que se pueda volver a apostar.
                try {
                    const cierre = await finalizarDino(0);
                    setSaldo(cierre.saldo);
                    setError('Tenías una partida de Dino sin terminar y se registró como perdida. Puedes apostar de nuevo.');
                } catch (err2) {
                    setError(err2.message);
                }
            } else {
                setError(err.message);
            }
            setCargando(false);
        }
}
// Color de la caja del resultado (mismas clases que Ruleta y Blackjack, en juegos.css)
let claseResultado = 'juego-resultado perdio';
if (resultado && resultado.partida.resultado === 'GANADO') {
    claseResultado = 'juego-resultado gano';
} else if (resultado && resultado.partida.resultado === 'EMPATE') {
    claseResultado = 'juego-resultado empate';
}
function reclamarDino() {
    iframeRef.current?.contentWindow?.postMessage(
        {tipo: 'RECLAMAR_DINO_API'},
        window.location.origin
    );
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
            <form onSubmit={enviar} noValidate className="juego-form">
                <label htmlFor="apuesta">
                    Apuesta ({juego.minBet.toLocaleString('es-CL')} a {juego.maxBet.toLocaleString('es-CL')}):
                </label>{' '}
                <input id="apuesta" type="text" value={apuesta} onChange={(e) => setApuesta(e.target.value)}/>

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
                {juego.id === 'slots' && (
                    <>
                        <label htmlFor="lineas">Líneas:</label>{' '}
                        <select id="lineas" value={lineasSlots} onChange={(e) => {
                            setLineasSlots(e.target.value);
                            iframeRef.current?.contentWindow?.postMessage(
                                {tipo: 'ACTUALIZAR_LINEAS', lineas: Number(e.target.value)},
                                window.location.origin
                            );
                        }}
                        >
                            <option value="1">1 línea</option>
                            <option value="3">3 líneas</option>
                            <option value="5">5 líneas</option>
                            <option value="9">9 líneas</option>
                        </select>{' '}
                    </>
                )}

                {juego.id === 'dino' && dinoCorriendo? (
                <button type="button" className="mi-botton" onClick={reclamarDino}> RECLAMAR AHORA </button> ) : (
                    <button type= "submit" className="mi-botton" disabled={cargando}>
                    {cargando ? 'Jugando' : 'Apostar'}
                </button>
                    )}
            </form>

            {error && <p className="error-campo" role="alert">{error}</p>}

            {resultado && (
                <div role="status" className={claseResultado}>
                    {juego.id === 'ruleta' && <p> salio el numero: {resultado.numero}({resultado.color})</p>}
                    {juego.id === 'dino' && <p> El meteorito cayó en: {resultado.crashPoint}x</p>}
                    <p>Multiplicador: {resultado.partida.multiplicador}x</p>
                    <p>Resultado: {resultado.partida.resultado}</p>
                    <p>Premio: ${resultado.partida.premio.toLocaleString('es-CL')} CLP</p>
                </div>
            )}
        </div>
    );
}