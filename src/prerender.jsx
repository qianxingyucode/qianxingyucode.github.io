import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { site, themeStyles } from './siteConfig.js';
export function render() {
  return { body: renderToString(<App />), site, themeStyles };
}
