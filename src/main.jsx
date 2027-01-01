
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

import './index.css';
import './styles/variables.css';
import './styles/global.css';
import './styles/responsive.css';

function initializeAppearance() {
  const root = document.documentElement;

  const validThemes = ['light', 'dark', 'system'];
  const validPalettes = [
    'original',
    'blue',
    'green',
    'red',
    'orange',
    'custom'
  ];

  const savedTheme = localStorage.getItem('noor_app_theme') || 'light';
  const savedPalette = localStorage.getItem('noor_app_palette') || 'original';
  const savedLayout = localStorage.getItem('noor_palette_layout') || 'light';
  const savedCustomColor =
    localStorage.getItem('noor_custom_layout_color') || '#6D28D9';

  const theme = validThemes.includes(savedTheme) ? savedTheme : 'light';
  const palette = validPalettes.includes(savedPalette)
    ? savedPalette
    : 'original';
  const layout = savedLayout === 'dark' ? 'dark' : 'light';

  root.setAttribute('data-theme', theme);
  root.setAttribute('data-palette', palette);
  root.setAttribute('data-layout', layout);

  // Remove old independent accent scheme
  root.removeAttribute('data-accent-palette');
  root.style.removeProperty('--accent-color');
  root.style.removeProperty('--accent-light');
  root.style.removeProperty('--accent-soft');

  // Restore custom website theme
  if (palette === 'custom') {
    root.style.setProperty('--primary', savedCustomColor);

    root.style.setProperty(
      '--primary-dark',
      `color-mix(in srgb, ${savedCustomColor} 70%, black)`
    );

    root.style.setProperty(
      '--primary-light',
      `color-mix(in srgb, ${savedCustomColor} 18%, white)`
    );

    root.style.setProperty(
      '--primary-soft',
      `color-mix(in srgb, ${savedCustomColor} 7%, white)`
    );

    root.style.setProperty(
      '--bg-sidebar',
      `color-mix(in srgb, ${savedCustomColor} 55%, #171329)`
    );
  } else {
    root.style.removeProperty('--primary');
    root.style.removeProperty('--primary-dark');
    root.style.removeProperty('--primary-light');
    root.style.removeProperty('--primary-soft');
    root.style.removeProperty('--bg-sidebar');
  }
}

initializeAppearance();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
