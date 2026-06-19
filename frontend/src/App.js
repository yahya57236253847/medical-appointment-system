import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import ConfirmEmail from './pages/ConfirmEmail';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      fetch('/api/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setUser(data))
        .catch(error => console.error('Erreur:', error));
    }
  }, [token]);

  const handleLogin = (newToken, userData) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const PrivateRoute = ({ component, allowedRoles }) => {
    if (!token) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(user?.role)) return <Navigate to="/login" />;
    return component;
  };

  return (
    <Router>
      {token && <Navbar user={user} onLogout={handleLogout} />}
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/confirm-email" element={<ConfirmEmail />} />
        <Route path="/patient/dashboard" element={<PrivateRoute component={<PatientDashboard token={token} />} allowedRoles={['patient']} />} />
        <Route path="/doctor/dashboard" element={<PrivateRoute component={<DoctorDashboard token={token} />} allowedRoles={['medecin']} />} />
        <Route path="/admin/dashboard" element={<PrivateRoute component={<AdminDashboard token={token} />} allowedRoles={['admin']} />} />
        <Route path="/" element={token ? <Navigate to={`/${user?.role}/dashboard`} /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;