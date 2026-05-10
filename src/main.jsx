import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './modules/auth/context/AuthContext.jsx'
import { BuyerAccountProvider } from './modules/buyer/context/BuyerAccountContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BuyerAccountProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </BuyerAccountProvider>
    </AuthProvider>
  </StrictMode>,
)
