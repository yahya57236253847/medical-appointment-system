const transporter = require('../config/email');
const crypto = require('crypto');

const generateConfirmationToken = () => crypto.randomBytes(32).toString('hex');

const sendConfirmationEmail = async (email, nom, token, role) => {
  const confirmationLink = `${process.env.FRONTEND_URL}/confirm-email?token=${token}&email=${email}`;
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: '🏥 Confirmez votre compte',
    html: `<h2>Bienvenue ${nom}!</h2><p>Cliquez sur le lien pour confirmer votre email:</p><a href="${confirmationLink}">Confirmer</a>`,
  };
  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Erreur email:', error);
    return false;
  }
};

const sendAppointmentNotification = async (email, nom, medecin, date, heure, action) => {
  const messages = { created: 'Nouveau rendez-vous', confirmed: 'Confirmé', cancelled: 'Annulé' };
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `📅 ${messages[action]}`,
    html: `<h3>${messages[action]}</h3><p>Date: ${new Date(date).toLocaleDateString('fr-FR')}</p><p>Heure: ${heure}</p>`,
  };
  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Erreur email:', error);
    return false;
  }
};

module.exports = { generateConfirmationToken, sendConfirmationEmail, sendAppointmentNotification };