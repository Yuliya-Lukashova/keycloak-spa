import { createRoot } from 'react-dom/client';

import '@patternfly/react-core/dist/styles/base.css';
import './index.css';

import App from './App';
import { AuthProvider } from './auth/AuthProvider';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
