import { createRoot } from 'react-dom/client';
import './src/ui/global.css';
import { App } from './src/ui/App';

createRoot(document.getElementById('root')!).render(<App />);
