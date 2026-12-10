import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const root = document.getElementById('root');
const app = <StrictMode><App /></StrictMode>;

// The build writes the page's HTML into index.html (scripts/prerender.mjs), so React picks up what is
// already there. In development the root starts empty and React draws it.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
