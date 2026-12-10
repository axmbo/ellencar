import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import { destinoHttps } from './https'
import './estilo.css'

function iniciar() {
  registerSW({ immediate: true })

  // Pede ao navegador para não apagar os dados do app (quando suportado).
  navigator.storage?.persist?.().catch(() => {})

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

// Em http, o site publicado vai para https antes de abrir o banco ou registrar o service worker.
const destino = destinoHttps(location.href)
if (destino) location.replace(destino)
else iniciar()
