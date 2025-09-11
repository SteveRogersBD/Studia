import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import FloatingChatbot from './components/FloatingChatbot';
import { ToastProvider } from './components/ToastContainer';

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* Landing page - standalone without Layout */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Auth page - standalone without Layout */}
          <Route path="/auth" element={<AuthPage />} />
          
          {/* Dashboard - with Layout and FloatingChatbot */}
          <Route 
            path="/dashboard" 
            element={
              <Layout>
                <Dashboard />
                <FloatingChatbot />
              </Layout>
            } 
          />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;