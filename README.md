# 🏥 Système de Gestion de Rendez-vous Médicaux

Un système complet de gestion de rendez-vous médicaux avec authentification par email, trois rôles (Patient, Médecin, Admin) et confirmation de rendez-vous.

## 🚀 Fonctionnalités

### 👤 Patient
- ✅ Inscription avec confirmation par email
- ✅ Voir ses rendez-vous
- ✅ Confirmer ou refuser les rendez-vous

### 👨‍⚕️ Médecin
- ✅ Inscription avec confirmation par email
- ✅ Ajouter/Fixer des rendez-vous
- ✅ Voir l'état des rendez-vous

### 🔐 Admin
- ✅ Gérer les patients et médecins
- ✅ Tableau de bord avec statistiques
- ✅ Accès sécurisé avec code

## 📦 Installation

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## 🛠️ Technologies
- Node.js + Express
- MongoDB
- React 18
- JWT + Nodemailer