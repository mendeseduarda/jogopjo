import './ui/styles.css';
import { GameApp } from './app/GameApp';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemento principal não encontrado.');
const app = new GameApp(root);
void app.start();
window.addEventListener('pagehide', () => app.dispose(), { once: true });
