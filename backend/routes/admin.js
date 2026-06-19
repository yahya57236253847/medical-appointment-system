const express = require('express');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { verifyToken, verifyRole } = require('../middleware/auth');

const router = express.Router();

router.get('/patients', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const patients = await User.find({ role: 'patient' }).select('-motDePasse');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.get('/medecins', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const medecins = await User.find({ role: 'medecin' }).select('-motDePasse');
    res.json(medecins);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.put('/users/:userId/status', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const { actif } = req.body;
    if (typeof actif !== 'boolean') return res.status(400).json({ message: 'Booléen requis' });
    
    const utilisateur = await User.findById(req.params.userId);
    if (!utilisateur) return res.status(404).json({ message: 'Non trouvé' });
    
    utilisateur.actif = actif;
    await utilisateur.save();
    res.json({ message: 'Modifié', utilisateur: utilisateur.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.delete('/users/:userId', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const utilisateur = await User.findByIdAndDelete(req.params.userId);
    if (!utilisateur) return res.status(404).json({ message: 'Non trouvé' });
    
    if (utilisateur.role === 'patient') await Appointment.deleteMany({ patient: utilisateur._id });
    else if (utilisateur.role === 'medecin') await Appointment.deleteMany({ medecin: utilisateur._id });
    
    res.json({ message: 'Supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.get('/stats', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const stats = {
      totalPatients: await User.countDocuments({ role: 'patient' }),
      totalMedecins: await User.countDocuments({ role: 'medecin' }),
      totalRendezVous: await Appointment.countDocuments(),
      rendezVousConfirmes: await Appointment.countDocuments({ statut: 'confirmé' }),
      rendezVousEnAttente: await Appointment.countDocuments({ statut: 'en_attente' }),
      rendezVousRefuses: await Appointment.countDocuments({ statut: 'refusé' }),
    };
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;