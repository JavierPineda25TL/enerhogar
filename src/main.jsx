import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { HogarProvider } from './state/HogarProvider';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HogarProvider>
      <App />
    </HogarProvider>
  </StrictMode>,
);