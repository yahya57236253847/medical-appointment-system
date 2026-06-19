const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  medecin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  heure: { type: String, required: true },
  description: { type: String },
  statut: { type: String, enum: ['en_attente', 'confirmé', 'refusé', 'complété', 'annulé'], default: 'en_attente' },
  raison_refus: { type: String },
  notes_medecin: { type: String },
  notes_patient: { type: String },
  creéÀ: { type: Date, default: Date.now },
  confirmé_patient_à: { type: Date },
  modifiéÀ: { type: Date, default: Date.now },
});

appointmentSchema.index({ medecin: 1, date: 1 });
appointmentSchema.index({ patient: 1, date: 1 });
appointmentSchema.index({ statut: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);