import { ClerkProvider } from '@clerk/clerk-react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login_copy';
import Register from './pages/auth/Register_copy';
import MimicSwaggerUI from './pages/auth/mimic_swagger_ui';
import './App.css'; // preserve existing styles if any

// Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  console.error("Missing VITE_CLERK_PUBLISHABLE_KEY. Please add it to your .env file.");
  // We don't throw an error directly to keep the UI somewhat functional (it will crash Clerk though)
}

function App() {
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY || ''} afterSignOutUrl="/">
      <BrowserRouter>
        <Routes>
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/swagger" element={<MimicSwaggerUI />} />
          {/* Redirect root to Swagger UI for quick testing */}
          <Route path="/" element={<Navigate to="/auth/swagger" replace />} />
        </Routes>
      </BrowserRouter>
    </ClerkProvider>
  );
}

export default App;
