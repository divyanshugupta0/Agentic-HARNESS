import './styles/main.css';
import './styles/components.css';
import './styles/responsive.css';
import { mountApp } from './app.js';

const root = document.getElementById('app');
if (root) {
  mountApp(root);
}
