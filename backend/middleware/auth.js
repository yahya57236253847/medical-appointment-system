const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token non fourni' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.utilisateur = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token invalide' });
  }
};

const verifyRole = (...roles) => {
  return (req, res, next) => {
    if (!req.utilisateur) return res.status(401).json({ message: 'Non authentifié' });
    if (!roles.includes(req.utilisateur.role)) return res.status(403).json({ message: 'Accès refusé' });
    next();
  };
};

const verifyAdminCode = (req, res, next) => {
  const adminCode = req.body.codeAdmin || req.headers['x-admin-code'];
  if (adminCode !== process.env.ADMIN_CODE) return res.status(403).json({ message: 'Code admin invalide' });
  next();
};

module.exports = { verifyToken, verifyRole, verifyAdminCode };