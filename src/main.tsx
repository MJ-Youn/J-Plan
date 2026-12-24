import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initGlobalErrorLogger } from './utils/errorLogger';
import { printConsoleGreeting } from './utils/consoleGreeting';

if (import.meta.env.DEV) {
    document.title = `[Local] ${document.title}`;
}

initGlobalErrorLogger();
printConsoleGreeting();

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
