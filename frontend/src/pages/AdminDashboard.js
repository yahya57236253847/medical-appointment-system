import React, { useState, useEffect } from 'react';

function AdminDashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('stats');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      const [statsRes, patientsRes, medecinsRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/patients', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/medecins', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      setStats(await statsRes.json());
      setPatients(await patientsRes.json() || []);
      setMedecins(await medecinsRes.json() || []);
    } catch (err) {
      setError('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ actif: !currentStatus }),
      });

      if (response.ok) {
        setSuccess(`Utilisateur ${!currentStatus ? 'activé' : 'désactivé'}`);
        fetchData();
      }
    } catch (err) {
      setError('Erreur');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr?')) return;
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setSuccess('Supprimé');
        fetchData();
      }
    } catch (err) {
      setError('Erreur');
    }
  };

  if (loading) return <div className="container loading">⏳ Chargement...</div>;

  return (
    <div className="container">
      <h1>🔐 Tableau de bord Administrateur</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3>👥 Patients</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.totalPatients}</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3>👨‍⚕️ Médecins</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#2196F3' }}>{stats.totalMedecins}</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3>✅ Confirmés</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.rendezVousConfirmes}</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3>⏳ En attente</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#FFC107' }}>{stats.rendezVousEnAttente}</p>
          </div>
        </div>
      )}

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button className={`btn ${activeTab === 'patients' ? 'btn-primary' : 'btn-info'}`} onClick={() => setActiveTab('patients')}>👥 Patients</button>
        <button className={`btn ${activeTab === 'medecins' ? 'btn-primary' : 'btn-info'}`} onClick={() => setActiveTab('medecins')}>👨‍⚕️ Médecins</button>
      </div>

      {activeTab === 'patients' && (
        <div className="card">
          <h2>👥 Patients</h2>
          <table>
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Statut</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p._id}>
                  <td>{p.prenom} {p.nom}</td>
                  <td>{p.email}</td>
                  <td><span className={`badge badge-${p.actif ? 'success' : 'danger'}`}>{p.actif ? 'Actif' : 'Inactif'}</span></td>
                  <td>
                    <button className="btn btn-info" onClick={() => handleToggleStatus(p._id, p.actif)} style={{ marginRight: '5px' }}>{p.actif ? '🔒' : '🔓'}</button>
                    <button className="btn btn-secondary" onClick={() => handleDeleteUser(p._id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'medecins' && (
        <div className="card">
          <h2>👨‍⚕️ Médecins</h2>
          <table>
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Spécialité</th><th>Statut</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {medecins.map(m => (
                <tr key={m._id}>
                  <td>{m.prenom} {m.nom}</td>
                  <td>{m.email}</td>
                  <td>{m.specialite || '-'}</td>
                  <td><span className={`badge badge-${m.actif ? 'success' : 'danger'}`}>{m.actif ? 'Actif' : 'Inactif'}</span></td>
                  <td>
                    <button className="btn btn-info" onClick={() => handleToggleStatus(m._id, m.actif)} style={{ marginRight: '5px' }}>{m.actif ? '🔒' : '🔓'}</button>
                    <button className="btn btn-secondary" onClick={() => handleDeleteUser(m._id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;