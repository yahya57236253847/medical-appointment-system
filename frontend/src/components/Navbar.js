import React from 'react';
import { useNavigate } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">🏥 Rendez-vous Médicaux</div>
        <div className="navbar-menu">
          {user && <span>👤 {user.prenom} {user.nom}</span>}
          <button onClick={handleLogout} className="btn btn-secondary">
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;