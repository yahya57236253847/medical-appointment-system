import React, { useState, useEffect } from 'react';

function PatientDashboard({ token }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [token]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch('/api/appointments/my-appointments', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setAppointments(data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (appointmentId) => {
    try {
      const response = await fetch(`/api/appointments/${appointmentId}/confirm`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setSuccess('Rendez-vous confirmé!');
        fetchAppointments();
      }
    } catch (err) {
      setError('Erreur');
    }
  };

  const handleRefuse = async (appointmentId) => {
    const raison = prompt('Raison du refus:');
    try {
      const response = await fetch(`/api/appointments/${appointmentId}/refuse`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ raison: raison || '' }),
      });
      if (response.ok) {
        setSuccess('Rendez-vous refusé');
        fetchAppointments();
      }
    } catch (err) {
      setError('Erreur');
    }
  };

  if (loading) return <div className="container loading">⏳ Chargement...</div>;

  return (
    <div className="container">
      <h1>👤 Tableau de bord Patient</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="card">
        <h2>📅 Mes Rendez-vous</h2>
        {appointments.length === 0 ? (
          <p>Aucun rendez-vous</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Médecin</th>
                <th>Date</th>
                <th>Heure</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(apt => (
                <tr key={apt._id}>
                  <td>{apt.medecin?.prenom} {apt.medecin?.nom}</td>
                  <td>{new Date(apt.date).toLocaleDateString('fr-FR')}</td>
                  <td>{apt.heure}</td>
                  <td><span className={`badge badge-${apt.statut === 'confirmé' ? 'success' : apt.statut === 'refusé' ? 'danger' : 'warning'}`}>{apt.statut}</span></td>
                  <td>
                    {apt.statut === 'en_attente' && (
                      <div>
                        <button className="btn btn-primary" onClick={() => handleConfirm(apt._id)} style={{ marginRight: '5px' }}>✅ Confirmer</button>
                        <button className="btn btn-secondary" onClick={() => handleRefuse(apt._id)}>❌ Refuser</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default PatientDashboard;