/**
 * Super Tic Tac Toe — entry point.
 *
 * Mounts the React application into the DOM element with id="root".
 * StrictMode is enabled during development to help detect side-effects.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)