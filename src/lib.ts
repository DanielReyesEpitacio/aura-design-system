// Entrada del build de la librería: carga los estilos globales en el orden correcto
// y reexporta la API pública. Los tipos se generan desde src/index.ts (sin CSS).
import './styles/base.css'
import './styles/color.css'
import './components/AuFeedback.css'
export * from './index'
// motion.css va después de los estilos de los componentes para poder ajustar sus transiciones.
import './styles/motion.css'
