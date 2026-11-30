// PROVISIONAL: reemplazar por el Estado de la Persona 2.
export default function Estado({ tipo, mensaje }) {
  const textos = { cargando: 'Cargando...', error: 'Ocurrió un error.', vacio: 'No hay datos.' };
  return <p role={tipo === 'error' ? 'alert' : 'status'}>{mensaje || textos[tipo]}</p>;
}
