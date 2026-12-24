import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import QCLearnTP from './QCLearnTP.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QCLearnTP />
  </StrictMode>,
)
