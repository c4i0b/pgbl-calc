import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './ui/theme.css';
import './ui/styles/base.css';
import './ui/styles/controls.css';
import './ui/styles/custom.css';
import './ui/styles/hero.css';
import './ui/styles/metrics.css';
import './ui/styles/compare.css';
import './ui/styles/composition.css';
import './ui/styles/layout.css';
import './ui/styles/surfaces.css';
import './ui/styles/fund-picker.css';
import './ui/styles/year-table.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
