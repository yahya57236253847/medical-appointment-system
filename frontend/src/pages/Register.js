import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', motDePasse: '', confirmMotDePasse: '',
    role: 'patient', telephone: '', specialite: '', codeAdmin: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (formData.motDePasse !== formData.confirmMotDePasse) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        return;
      }

      setSuccess(data.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError('Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '8px', width: '100%', maxWidth: '500px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>📋 Inscription</h1>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Je suis:</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {['patient', 'medecin', 'admin'].map(role => (
                <label key={role} style={{ padding: '15px', border: formData.role === role ? '2px solid #667eea' : '2px solid #ddd', borderRadius: '4px', cursor: 'pointer', textAlign: 'center', background: formData.role === role ? '#667eea' : 'white', color: formData.role === role ? 'white' : '#333' }}>
                  <input type="radio" name="role" value={role} checked={formData.role === role} onChange={handleChange} style={{ display: 'none' }} />
                  {role === 'patient' ? '👤 Patient' : role === 'medecin' ? '👨‍⚕️ Médecin' : '🔐 Admin'}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Prénom:</label>
            <input type="text" name="prenom" value={formData.prenom} onChange={handleChange} required disabled={loading} />
          </div>
          <div className="form-group">
            <label>Nom:</label>
            <input type="text" name="nom" value={formData.nom} onChange={handleChange} required disabled={loading} />
          </div>
          <div className="form-group">
            <label>Email:</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required disabled={loading} />
          </div>
          <div className="form-group">
            <label>Téléphone:</label>
            <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} disabled={loading} />
          </div>

          {formData.role === 'medecin' && (
            <div className="form-group">
              <label>Spécialité:</label>
              <input type="text" name="specialite" value={formData.specialite} onChange={handleChange} placeholder="ex: Cardiologie" disabled={loading} />
            </div>
          )}

          {formData.role === 'admin' && (
            <div className="form-group">
              <label>Code Admin:</label>
              <input type="password" name="codeAdmin" value={formData.codeAdmin} onChange={handleChange} required disabled={loading} />
            </div>
          )}

          <div className="form-group">
            <label>Mot de passe:</label>
            <input type="password" name="motDePasse" value={formData.motDePasse} onChange={handleChange} required disabled={loading} />
          </div>
          <div className="form-group">
            <label>Confirmer le mot de passe:</label>
            <input type="password" name="confirmMotDePasse" value={formData.confirmMotDePasse} onChange={handleChange} required disabled={loading} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? '⏳ Inscription...' : 'S\'inscrire'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>Vous avez déjà un compte? <Link to="/login">Se connecter</Link></p>
      </div>
    </div>
  );
}

export default Register;