import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './styles/style.css'
import Header from './componentes/Header.jsx'
import RutaProtegida from './componentes/RutaProtegida.jsx'
import { SesionProvider } from './context/SesionProvider.jsx'
import Billetera from './vistas/Billetera.jsx'
import Catalogo from './vistas/Catalogo.jsx'
import Historial from './vistas/Historial.jsx'
import Jugar from './vistas/Jugar.jsx'
import Login from './vistas/Login.jsx'
import NoEncontrado from './vistas/NoEncontrado.jsx'
import Registro from './vistas/Registro.jsx'

function App() {
  const [busqueda, setBusqueda] = useState('')

  return (
    <BrowserRouter>
      <SesionProvider>
        <Header busqueda={busqueda} onBusqueda={setBusqueda} />
        <main>
          <Routes>
            <Route path="/" element={<Catalogo busqueda={busqueda} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/historial" element={<RutaProtegida><Historial /></RutaProtegida>} />
            <Route path="/billetera" element={<RutaProtegida><Billetera /></RutaProtegida>} />
            <Route path="/jugar/:juegoId" element={<RutaProtegida><Jugar /></RutaProtegida>} />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </main>
        <footer className="pie-pagina">
          <p>© 2026 Casino Nova - Todos los derechos reservados</p>
        </footer>
      </SesionProvider>
    </BrowserRouter>
  )
}

export default App