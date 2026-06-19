import React, { useState, useEffect } from 'react';

function DoctorDashboard({ token }) {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ patientId: '', date: '', heure: '', description: '' });

  useEffect(() => {
    fetchAppointments();
    fetchPatients();
  }, [token]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch('/api/appointments/my-appointments', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setAppointments(data || []);
    } catch (err) {
      setError('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await fetch('/api/admin/patients', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPatients(data || []);
      }
    } catch (err) {
      console.error('Erreur');
    }
  };

  const handleAddAppointment = async (e) => {
    e.preventDefault();
    if (!formData.patientId || !formData.date || !formData.heure) {
      setError('Tous les champs requis');
      return;
    }

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSuccess('Rendez-vous créé!');
        setFormData({ patientId: '', date: '', heure: '', description: '' });
        setShowForm(false);
        fetchAppointments();
      }
    } catch (err) {
      setError('Erreur');
    }
  };

  if (loading) return <div className="container loading">⏳ Chargement...</div>;

  return (
    <div className="container">
      <h1>👨‍⚕️ Tableau de bord Médecin</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2>📅 Ajouter un rendez-vous</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? '❌' : '➕'} Nouveau</button>
        </div>

        {showForm && (
          <form onSubmit={handleAddAppointment} style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #ddd' }}>
            <div className="form-group">
              <label>Patient:</label>
              <select value={formData.patientId} onChange={(e) => setFormData({ ...formData, patientId: e.target.value })} required>
                <option value="">Sélectionner</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.prenom} {p.nom}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Date:</label>
              <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Heure:</label>
              <input type="time" value={formData.heure} onChange={(e) => setFormData({ ...formData, heure: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description:</label>
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">📅 Créer</button>
          </form>
        )}
      </div>

      <div className="card">
        <h2>📋 Mes Rendez-vous</h2>
        {appointments.length === 0 ? (
          <p>Aucun</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Heure</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(apt => (
                <tr key={apt._id}>
                  <td>{apt.patient?.prenom} {apt.patient?.nom}</td>
                  <td>{new Date(apt.date).toLocaleDateString('fr-FR')}</td>
                  <td>{apt.heure}</td>
                  <td><span className={`badge badge-${apt.statut === 'confirmé' ? 'success' : 'warning'}`}>{apt.statut}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default DoctorDashboard;