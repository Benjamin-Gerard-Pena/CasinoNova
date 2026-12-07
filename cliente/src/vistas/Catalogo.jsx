import { useEffect } from 'react';
import { juegosDisponibles } from '../data/dataJuegos.js';
import TarjetaJuego from '../componentes/TarjetaJuego.jsx';

export default function Catalogo() {
  useEffect(() => { document.title = 'Juegos'; }, []);

  return (
    <section className="vista">
      <h1>Juegos</h1>
      <div className="botones">
        {juegosDisponibles.map((j) => <TarjetaJuego key={j.id} juego={j} />)}
      </div>
    </section>
  );
}
