import {useState} from 'react';
import {crearPartida} from '../api/cliente.js';
import {useSesion} from '../context/SesionContexto.js';

export default function PanelApuesta({juego}) {
  const {setSaldo} = useSesion();
  const [apuesta, setApuesta] = useState('');
  const [eleccion, setEleccion] = useState('rojo');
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
    if (eleccion != 'rojo' && eleccion != 'negro') {
        eleccionEnviar= Number(eleccion);
    }

    setCargando(true);
    setError('');
    setResultado(null);
    try {
        const r= await crearPartida({juegoId: juego.id, apuesta: valor, eleccion: eleccionEnviar});
        setSaldo(r.saldo);
        setResultado(r.partida);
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
      <form onSubmit={enviar} noValidate>
        <label htmlFor="apuesta">
          Apuesta ({juego.minBet.toLocaleString('es-CL')} a {juego.maxBet.toLocaleString('es-CL')}):
        </label>{' '}
        <input id="apuesta" type="text" value={apuesta} onChange={(e) => setApuesta(e.target.value)} />

        <label htmlFor="eleccion">Elección:</label>{' '}
        <select id="eleccion" value={eleccion} onChange={(e) => setEleccion(e.target.value)}>
          <option value="rojo">Rojo</option>
          <option value="negro">Negro</option>
          {numeros.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>{' '}

        <button type="submit" className="mi-botton" disabled={cargando}>
          {cargando ? 'Jugando...' : 'Apostar'}
        </button>
      </form>

      {error && <p className="error-campo" role="alert">{error}</p>}

      {resultado && (
        <div role="status">
          <p>Salió el número: {resultado.numero}</p>
          <p>Resultado: {resultado.resultado}</p>
          <p>Premio: ${resultado.premio.toLocaleString('es-CL')} CLP</p>
        </div>
      )}
    </div>
  );
}