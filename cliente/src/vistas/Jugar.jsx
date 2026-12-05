import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { juegosDisponibles } from '../data/dataJuegos.js';
import PanelApuesta from '../componentes/PanelApuesta.jsx';

export default function Jugar() {
  const { juegoId } = useParams();
  const juego = juegosDisponibles.find((j) => j.id === juegoId);

  useEffect(() => { document.title = juego ? juego.nombre : 'Juego no encontrado'; }, [juego]);

  if (!juego) return <section className="vista"><h1>Ese juego no existe</h1><Link to="/">Volver</Link></section>;

  return (
    <section className="vista">
      <Link to="/">Volver</Link>
      <h1>{juego.nombre}</h1>
      <p>{juego.regla}</p>
        {['ruleta', 'dino', 'slots'].includes(juego.id) ? <PanelApuesta juego={juego} /> : <p> proximamente</p> }
    </section>
  );
}
