import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users" element={<Dashboard />} />
          <Route path="/settings" element={<div className="p-4">Settings Page (Coming Soon)</div>} />
        </Routes>
      </DashboardLayout>
    </Router>
  );
}

export default App;
