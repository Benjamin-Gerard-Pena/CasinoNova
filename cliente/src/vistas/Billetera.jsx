import { useEffect, useState } from 'react';
import { depositar } from '../api/cliente.js';
import { useSesion } from '../context/SesionContexto.js';

export default function Billetera() {
  const { saldo, setSaldo } = useSesion();
  const [monto, setMonto] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => { document.title = 'Billetera'; }, []);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');

    const valor = Number(monto);
    if (!Number.isInteger(valor) || valor <= 0 || valor > 1000000) {
      setError('Ingresa un número entero mayor que 0 y como máximo 1.000.000.');
      return;
    }

    setCargando(true);
    try {
      const r = await depositar(valor);
      setSaldo(r.saldo);
      setMonto('');
      setMensaje('Depósito realizado.');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="vista">
      <h1>Billetera</h1>
      <p>Saldo actual: ${saldo.toLocaleString('es-CL')} CLP</p>
      <form onSubmit={enviar} noValidate>
        <label htmlFor="monto">Monto a depositar:</label>{' '}
        <input id="monto" type="text" value={monto} onChange={(e) => setMonto(e.target.value)} />{' '}
        <button type="submit" className="mi-botton" disabled={cargando}>
          {cargando ? 'Depositando...' : 'Depositar'}
        </button>
        {error && <p className="error-campo" role="alert">{error}</p>}
        {mensaje && <p role="status">{mensaje}</p>}
      </form>
    </section>
  );
}