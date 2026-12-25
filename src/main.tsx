import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router'
import { router } from './router'
import { Toaster } from 'sonner'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { persistor, store } from './redux/store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
   <Provider store={store}>
  <PersistGate loading={null} persistor={persistor}>
        <Toaster position="top-center" richColors />
        <RouterProvider router={router} />
      </PersistGate>
    </Provider>
  </StrictMode>,
)
