import { Link } from 'react-router-dom';

export default function TarjetaJuego({ juego }) {
  return (
    <Link className="botton-interactivo" to={`/jugar/${juego.id}`}>
      <img src={`/${juego.imagen}`} alt={juego.nombre} />
      <div className="info-juego">
        <h4>{juego.nombre}</h4>
        <p>
          Apuesta mín: ${juego.minBet.toLocaleString('es-CL')} CLP | máx: ${juego.maxBet.toLocaleString('es-CL')} CLP
        </p>
        <p>{juego.regla}</p>
      </div>
    </Link>
  );
}
