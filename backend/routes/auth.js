const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { generateConfirmationToken, sendConfirmationEmail } = require('../services/emailService');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, role, telephone, specialite, codeAdmin } = req.body;
    if (!nom || !prenom || !email || !motDePasse || !role) return res.status(400).json({ message: 'Tous les champs sont requis' });
    if (!['patient', 'medecin', 'admin'].includes(role)) return res.status(400).json({ message: 'Rôle invalide' });
    
    const utilisateurExistant = await User.findOne({ email });
    if (utilisateurExistant) return res.status(400).json({ message: 'Cet email est déjà enregistré' });
    if (role === 'admin' && codeAdmin !== process.env.ADMIN_CODE) return res.status(403).json({ message: 'Code admin invalide' });
    
    const tokenConfirmation = generateConfirmationToken();
    const nouvelUtilisateur = new User({ nom, prenom, email, motDePasse, role, telephone, specialite: role === 'medecin' ? specialite : undefined, tokenConfirmation });
    await nouvelUtilisateur.save();
    
    await sendConfirmationEmail(email, `${prenom} ${nom}`, tokenConfirmation, role);
    
    if (role === 'admin') {
      const adminDoc = new Admin({ utilisateur: nouvelUtilisateur._id, codeAcces: process.env.ADMIN_CODE });
      await adminDoc.save();
    }
    
    res.status(201).json({ message: 'Inscription réussie!', utilisateur: nouvelUtilisateur.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

router.post('/confirm-email', async (req, res) => {
  try {
    const { token, email } = req.body;
    if (!token || !email) return res.status(400).json({ message: 'Token et email sont requis' });
    
    const utilisateur = await User.findOne({ email, tokenConfirmation: token });
    if (!utilisateur) return res.status(400).json({ message: 'Token invalide' });
    
    utilisateur.confirmé = true;
    utilisateur.tokenConfirmation = undefined;
    await utilisateur.save();
    res.json({ message: 'Email confirmé avec succès!' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    if (!email || !motDePasse) return res.status(400).json({ message: 'Email et mot de passe requis' });
    
    const utilisateur = await User.findOne({ email });
    if (!utilisateur) return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
    if (!utilisateur.confirmé) return res.status(400).json({ message: 'Confirmez votre email' });
    
    const motDePasseValide = await utilisateur.comparerMotDePasse(motDePasse);
    if (!motDePasseValide) return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
    if (!utilisateur.actif) return res.status(403).json({ message: 'Compte désactivé' });
    
    const token = jwt.sign({ id: utilisateur._id, email: utilisateur.email, role: utilisateur.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Connexion réussie', token, utilisateur: utilisateur.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.get('/profile', verifyToken, async (req, res) => {
  try {
    const utilisateur = await User.findById(req.utilisateur.id);
    if (!utilisateur) return res.status(404).json({ message: 'Non trouvé' });
    res.json(utilisateur.toJSON());
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;