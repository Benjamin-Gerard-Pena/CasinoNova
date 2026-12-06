import { useEffect, useState } from 'react';
import { depositar } from '../api/cliente.js';
import { useSesion } from '../context/SesionContexto.js';

// Debe ser igual al máximo que valida el servidor en servidor/routes/jugador.js
const MAXIMO = 1000000;

export default function Billetera() {
  const { saldo, setSaldo } = useSesion();
  const [monto, setMonto] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => { document.title = 'Billetera'; }, []);

  function cambiarMonto(e) {
    // Se quita todo lo que no sea un dígito (letras, puntos, signos)
    const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
    if (Number(soloNumeros) > MAXIMO) {
      // no deja escribir un monto mayor al máximo y avisa por qué
      setError('Debe ser un monto entre 1 y ' + MAXIMO.toLocaleString('es-CL') + '.');
      setMensaje('');
      return;
    }
    setError(''); // si el monto vuelve a ser válido, se quita el aviso
    setMonto(soloNumeros);
  }

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');

    const valor = Number(monto);
    if (!Number.isInteger(valor) || valor <= 0 || valor > MAXIMO) {
      setError('Ingresa un monto mayor que 0 y como máximo ' + MAXIMO.toLocaleString('es-CL') + '.');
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
        <input id="monto" type="text" inputMode="numeric" value={monto} onChange={cambiarMonto} />{' '}
        <button type="submit" className="mi-botton" disabled={cargando}>
          {cargando ? 'Depositando...' : 'Depositar'}
        </button>
        {error && <p className="error-campo" role="alert">{error}</p>}
        {mensaje && <p role="status">{mensaje}</p>}
      </form>
    </section>
  );
}