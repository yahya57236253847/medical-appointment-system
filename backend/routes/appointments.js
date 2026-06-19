const express = require('express');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { verifyToken, verifyRole } = require('../middleware/auth');
const { sendAppointmentNotification } = require('../services/emailService');

const router = express.Router();

router.post('/', verifyToken, verifyRole('medecin'), async (req, res) => {
  try {
    const { patientId, date, heure, description } = req.body;
    if (!patientId || !date || !heure) return res.status(400).json({ message: 'Champs requis' });
    
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') return res.status(404).json({ message: 'Patient non trouvé' });
    
    const appointment = new Appointment({ medecin: req.utilisateur.id, patient: patientId, date: new Date(date), heure, description });
    await appointment.save();
    await appointment.populate('medecin', 'nom prenom email');
    await appointment.populate('patient', 'nom prenom email');
    
    const medecin = await User.findById(req.utilisateur.id);
    await sendAppointmentNotification(patient.email, `${patient.prenom}`, `${medecin.prenom}`, date, heure, 'created');
    
    res.status(201).json({ message: 'Rendez-vous créé', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.get('/my-appointments', verifyToken, async (req, res) => {
  try {
    let query = {};
    if (req.utilisateur.role === 'patient') query = { patient: req.utilisateur.id };
    else if (req.utilisateur.role === 'medecin') query = { medecin: req.utilisateur.id };
    
    const appointments = await Appointment.find(query).populate('medecin', 'nom prenom specialite').populate('patient', 'nom prenom').sort({ date: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.put('/:appointmentId/confirm', verifyToken, verifyRole('patient'), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment) return res.status(404).json({ message: 'Non trouvé' });
    if (appointment.patient.toString() !== req.utilisateur.id) return res.status(403).json({ message: 'Non autorisé' });
    if (appointment.statut !== 'en_attente') return res.status(400).json({ message: 'Impossible' });
    
    appointment.statut = 'confirmé';
    appointment.confirmé_patient_à = new Date();
    await appointment.save();
    res.json({ message: 'Confirmé', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.put('/:appointmentId/refuse', verifyToken, verifyRole('patient'), async (req, res) => {
  try {
    const { raison } = req.body;
    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment) return res.status(404).json({ message: 'Non trouvé' });
    if (appointment.patient.toString() !== req.utilisateur.id) return res.status(403).json({ message: 'Non autorisé' });
    if (appointment.statut !== 'en_attente') return res.status(400).json({ message: 'Impossible' });
    
    appointment.statut = 'refusé';
    appointment.raison_refus = raison;
    await appointment.save();
    res.json({ message: 'Refusé', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.get('/', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const appointments = await Appointment.find().populate('medecin', 'nom prenom').populate('patient', 'nom prenom').sort({ date: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;