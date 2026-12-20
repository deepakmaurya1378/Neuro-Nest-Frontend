import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';

import store from './app/store.js';
import App from './App.jsx';
import { ConfirmProvider } from './components/ConfirmDialog.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ConfirmProvider>
        <App />
        <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar newestOnTop closeOnClick theme="light" />
      </ConfirmProvider>
    </Provider>
  </StrictMode>
);
