import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { juegosDisponibles } from '../data/dataJuegos.js';
import PanelApuesta from '../componentes/PanelApuesta.jsx';
import Ruleta from '../componentes/Ruleta.jsx';
import Blackjack from '../componentes/Blackjack.jsx';
import '../styles/juegos.css';

export default function Jugar() {
  const { juegoId } = useParams();
  const juego = juegosDisponibles.find((j) => j.id === juegoId);

  useEffect(() => { document.title = juego ? juego.nombre : 'Juego no encontrado'; }, [juego]);

  if (!juego) return <section className="vista"><h1>Ese juego no existe</h1><Link to="/">Volver</Link></section>;

  // Ruleta y Blackjack tienen su propio componente; dino y slots usan PanelApuesta.
  let contenido = <p>Próximamente</p>;
  if (juego.id === 'ruleta') {
    contenido = <Ruleta juego={juego} />;
  } else if (juego.id === 'blackjack') {
    contenido = <Blackjack juego={juego} />;
  } else if (juego.id === 'dino' || juego.id === 'slots') {
    contenido = <PanelApuesta juego={juego} />;
  }

  return (
    <section className="vista">
      <Link to="/" className="mi-botton">Volver a juegos</Link>
      <h1>{juego.nombre}</h1>
      <p>{juego.regla}</p>
      {contenido}
    </section>
  );
}
