import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  useEffect(() => { document.title = 'Página no encontrada'; }, []);
  return (
    <section className="vista">
      <h1>Página no encontrada</h1>
      <Link to="/" className="mi-botton">Volver al inicio</Link>
    </section>
  );
}
