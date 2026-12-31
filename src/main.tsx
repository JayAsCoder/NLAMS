import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './more.css'
import './responsive.css'
import './toast.css'
import './interaction.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
