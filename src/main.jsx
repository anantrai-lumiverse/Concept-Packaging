import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/quote.css';
import './styles/questionnaire.css';
import App from './App';

// Focus rings are for keyboard users: switch them on with Tab, off with a mouse or finger.
addEventListener('keydown', (e) => e.key === 'Tab' && document.documentElement.classList.add('cp-keyboard'));
addEventListener('pointerdown', () => document.documentElement.classList.remove('cp-keyboard'));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
