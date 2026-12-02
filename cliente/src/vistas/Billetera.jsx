import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { depositar } from '../api/cliente.js';
import { useSesion } from '../context/SesionContexto.js';

export default function Billetera() {
  const { usuario, saldo, setSaldo } = useSesion();
  const [monto, setMonto] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { document.title = 'Billetera'; }, []);

  if (!usuario) return <Navigate to="/login" replace />;

  async function enviar(e) {
    e.preventDefault();
    const valor = Number(monto);
    if (!Number.isInteger(valor) || valor <= 0 || valor > 1000000) {
      setError('Ingresa un número entero mayor que 0 y como máximo 1.000.000.');
      return;
    }
    try {
      const r = await depositar(valor);
      setSaldo(r.saldo);
      setMonto('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="vista">
      <h1>Billetera</h1>
      <p>Saldo actual: ${saldo.toLocaleString('es-CL')} CLP</p>
      <form onSubmit={enviar} noValidate>
        <label htmlFor="monto">Monto a depositar:</label>{' '}
        <input id="monto" type="text" value={monto} onChange={(e) => setMonto(e.target.value)} />{' '}
        <button type="submit" className="mi-botton">Depositar</button>
        {error && <p className="error-campo">{error}</p>}
      </form>
    </section>
  );
}
