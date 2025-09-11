import React from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import FloatingChatbot from './components/FloatingChatbot';

function App() {
  return (
    <Layout>
      <Dashboard />
      <FloatingChatbot />
    </Layout>
  );
}

export default App;