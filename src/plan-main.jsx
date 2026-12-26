import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Shell } from './App.jsx'
import PlanPage from './components/PlanPage.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(<StrictMode><Shell><PlanPage /></Shell></StrictMode>)
