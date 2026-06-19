const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  utilisateur: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  codeAcces: { type: String, required: true },
  permissions: {
    gerer_patients: { type: Boolean, default: true },
    gerer_medecins: { type: Boolean, default: true },
    gerer_rendez_vous: { type: Boolean, default: true },
    voir_statistiques: { type: Boolean, default: true },
    gerer_admins: { type: Boolean, default: false },
  },
  dernier_login: { type: Date },
  creéÀ: { type: Date, default: Date.now },
  modifiéÀ: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Admin', adminSchema);