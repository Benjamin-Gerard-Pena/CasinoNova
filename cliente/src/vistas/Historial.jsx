import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { editarPartida, eliminarPartida, listarPartidas } from '../data/datosPrueba.js';
import Estado from '../componentes/Estado.jsx';
import { useSesion } from '../context/SesionContexto.js';

export default function Historial() {
  const { usuario } = useSesion();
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

  if (!usuario) return <Navigate to="/login" replace />;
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
                <td>{p.juegoId}</td>
                <td>${p.apuesta.toLocaleString('es-CL')}</td>
                <td>{p.resultado}</td>
                <td>${p.premio.toLocaleString('es-CL')}</td>
                <td>{new Date(p.fecha).toLocaleString('es-CL')}</td>
                <td>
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
                    <>
                      <button type="button" className="mi-botton" onClick={() => guardar(p._id)}>Guardar</button>{' '}
                      <button type="button" className="mi-botton" onClick={() => setEditando(null)}>Cancelar</button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="mi-botton" onClick={() => { setEditando(p._id); setTexto(p.comentario || ''); }}>
                        Editar comentario
                      </button>{' '}
                      <button type="button" className="mi-botton" onClick={() => eliminar(p._id)}>Eliminar</button>
                    </>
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
