import { useState } from 'react'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import Resumo from './pages/Resumo'
import Contas from './pages/Contas'
import ContaForm from './pages/ContaForm'
import Ajustes from './pages/Ajustes'
import BoasVindas, { jaViuBoasVindas } from './components/BoasVindas'
import { IconeAjustes, IconeContas, IconeResumo } from './components/Icones'

export default function App() {
  const [mostrarBoasVindas, setMostrarBoasVindas] = useState(() => !jaViuBoasVindas())

  return (
    <HashRouter>
      <div className="app">
        <main className="conteudo">
          <Routes>
            <Route path="/" element={<Resumo />} />
            <Route path="/contas" element={<Contas />} />
            <Route path="/nova" element={<ContaForm />} />
            <Route path="/conta/:id" element={<ContaForm />} />
            <Route path="/ajustes" element={<Ajustes onVerMensagem={() => setMostrarBoasVindas(true)} />} />
          </Routes>
        </main>
        <nav className="abas">
          <NavLink to="/" end>
            <IconeResumo />
            Resumo
          </NavLink>
          <NavLink to="/contas">
            <IconeContas />
            Contas
          </NavLink>
          <NavLink to="/ajustes">
            <IconeAjustes />
            Ajustes
          </NavLink>
        </nav>
        {mostrarBoasVindas && <BoasVindas onFechar={() => setMostrarBoasVindas(false)} />}
      </div>
    </HashRouter>
  )
}
