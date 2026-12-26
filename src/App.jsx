import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Exercises from './components/Exercises.jsx'
import { Board, Faq, Finish, Footer, Programs } from './components/Sections.jsx'

export function Shell({ children }) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <a href="#main" className="absolute -top-20 left-4 z-[60] bg-neon px-4 py-2 font-bold text-night focus:top-3">Skip to content</a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  )
}

const screens = {
  'how-it-works': <Board />,
  programs: <Programs />,
  workouts: <Exercises />,
  faq: <Faq />,
}

export default function App({ page = 'home' }) {
  return <Shell>{screens[page] ? <div className="pt-[70px]">{screens[page]}</div> : <><Hero /><Finish /></>}</Shell>
}
