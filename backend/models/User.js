const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  prenom: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  motDePasse: { type: String, required: true },
  role: { type: String, enum: ['patient', 'medecin', 'admin'], required: true },
  telephone: { type: String },
  specialite: { type: String },
  confirmé: { type: Boolean, default: false },
  tokenConfirmation: { type: String },
  actif: { type: Boolean, default: true },
  creéÀ: { type: Date, default: Date.now },
  modifiéÀ: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('motDePasse')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparerMotDePasse = async function (motDePasseFourni) {
  return await bcrypt.compare(motDePasseFourni, this.motDePasse);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.motDePasse;
  delete obj.tokenConfirmation;
  return obj;
};

module.exports = mongoose.model('User', userSchema);