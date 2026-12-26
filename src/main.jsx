import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const root = document.getElementById('root')
const app = <StrictMode><App page={root.dataset.page} /></StrictMode>
// The production page is prerendered for search engines; dev starts empty.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
