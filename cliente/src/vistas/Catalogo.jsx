import { useEffect } from 'react';
import { juegosDisponibles } from '../data/dataJuegos.js';
import TarjetaJuego from '../componentes/TarjetaJuego.jsx';
import Estado from '../componentes/Estado.jsx';

export default function Catalogo({ busqueda }) {
  useEffect(() => { document.title = 'Juegos'; }, []);

  const texto = busqueda.toLowerCase().trim();
  const juegos = juegosDisponibles.filter((j) => j.nombre.toLowerCase().includes(texto));

  return (
    <section className="vista">
      <h1>Juegos</h1>
      {juegos.length === 0 ? (
        <Estado tipo="vacio" mensaje="No se encontraron juegos." />
      ) : (
        <div className="botones">
          {juegos.map((j) => <TarjetaJuego key={j.id} juego={j} />)}
        </div>
      )}
    </section>
  );
}
