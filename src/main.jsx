import React from 'react'
import { createRoot } from 'react-dom/client'
import { StudioShell } from '../studio/react.jsx'
import './styles.css'
import './suite.css'
import App from './App.jsx'
import { Store } from './store.js'

Store.init()
createRoot(document.getElementById('root')).render(
  <StudioShell app="evals">
    <App />
  </StudioShell>,
)
