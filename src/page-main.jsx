// Guide, privacy and contact pages are plain HTML. Only the menu needs JavaScript.
import { hydrateRoot } from 'react-dom/client'
import { Nav } from './components/Navbar.jsx'
import './index.css'

hydrateRoot(document.getElementById('nav'), <Nav />)
