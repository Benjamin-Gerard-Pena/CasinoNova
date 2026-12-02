import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { juegosDisponibles } from '../data/dataJuegos.js';
import PanelApuesta from '../temporal/PanelApuesta.jsx';
import { useSesion } from '../context/SesionContexto.js';

export default function Jugar() {
  const { juegoId } = useParams();
  const { usuario } = useSesion();
  const juego = juegosDisponibles.find((j) => j.id === juegoId);

  useEffect(() => { document.title = juego ? juego.nombre : 'Juego no encontrado'; }, [juego]);

  if (!usuario) return <Navigate to="/login" replace />;
  if (!juego) return <section className="vista"><h1>Ese juego no existe</h1><Link to="/">Volver</Link></section>;

  return (
    <section className="vista">
      <Link to="/">Volver</Link>
      <h1>{juego.nombre}</h1>
      <PanelApuesta juego={juego} />
    </section>
  );
}
