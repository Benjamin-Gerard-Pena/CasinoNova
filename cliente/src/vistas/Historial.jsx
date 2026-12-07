import { useEffect, useState } from 'react';
import { editarPartida, eliminarPartida, listarPartidas } from '../api/cliente.js';
import Estado from '../componentes/Estado.jsx';

export default function Historial() {
  const [partidas, setPartidas] = useState([]);
  const [estado, setEstado] = useState('cargando');
  const [editando, setEditando] = useState(null);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Historial';
    listarPartidas()
      .then((datos) => {
        setPartidas(datos);
        setEstado('listo');
      })
      .catch(() => setEstado('error'));
  }, []);

  if (estado === 'cargando') return <Estado tipo="cargando" />;
  if (estado === 'error') return <Estado tipo="error" />;
  if (partidas.length === 0) return <Estado tipo="vacio" mensaje="Aún no tienes partidas" />;

  async function guardar(id) {
    try {
      const nueva = await editarPartida(id, { comentario: texto });
      setPartidas(partidas.map((p) => (p._id === id ? nueva : p)));
      setEditando(null);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar esta partida?')) return;
    try {
      await eliminarPartida(id);
      setPartidas(partidas.filter((p) => p._id !== id));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="vista">
      <h1>Historial</h1>
      {error && <p className="error-campo">{error}</p>}
      <div className="tabla-contenedor">
        <table>
          <thead>
            <tr>
              <th>Juego</th><th>Apuesta</th><th>Resultado</th><th>Premio</th><th>Fecha</th><th>Comentario</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {partidas.map((p) => (
              <tr key={p._id}>
                <td data-label="Juego">{p.juegoId}</td>
                <td data-label="Apuesta">${p.apuesta.toLocaleString('es-CL')}</td>
                <td data-label="Resultado">{p.resultado}</td>
                <td data-label="Premio">${p.premio.toLocaleString('es-CL')}</td>
                <td data-label="Fecha">{new Date(p.fecha).toLocaleString('es-CL')}</td>
                <td data-label="Comentario">
                  {editando === p._id ? (
                    <>
                      <label htmlFor={`c-${p._id}`}>Comentario:</label>{' '}
                      <input id={`c-${p._id}`} maxLength={200} value={texto} onChange={(e) => setTexto(e.target.value)} />
                    </>
                  ) : (
                    p.comentario
                  )}
                </td>
                <td>
                  {editando === p._id ? (
                    <div className="acciones">
                      <button type="button" className="mi-botton" onClick={() => guardar(p._id)}>Guardar</button>
                      <button type="button" className="mi-botton" onClick={() => setEditando(null)}>Cancelar</button>
                    </div>
                  ) : (
                    <div className="acciones">
                      <button type="button" className="mi-botton" onClick={() => { setEditando(p._id); setTexto(p.comentario || ''); }}>
                        Editar comentario
                      </button>
                      <button type="button" className="mi-botton" onClick={() => eliminar(p._id)}>Eliminar</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
