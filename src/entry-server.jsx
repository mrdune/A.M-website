/* Used only by "npm run build": renders the page to HTML so scripts/prerender.mjs can write it into dist/index.html. */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export const render = () => renderToString(<StrictMode><App /></StrictMode>);
