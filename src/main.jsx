import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  // Every framer-motion animation follows the visitor's reduced-motion setting (transforms off, opacity kept)
  <MotionConfig reducedMotion="user"><App /></MotionConfig>
)
