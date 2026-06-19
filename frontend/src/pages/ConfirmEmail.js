import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

function ConfirmEmail() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('Vérification...');
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (token && email) {
      fetch('/api/auth/confirm-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.message) {
            setMessage('✅ ' + data.message);
            setIsSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
          } else {
            setMessage('❌ ' + (data.message || 'Erreur'));
          }
        })
        .catch(() => setMessage('❌ Erreur'));
    }
  }, [searchParams, navigate]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '8px', textAlign: 'center' }}>
        <h1>📧 Confirmation d'email</h1>
        <div className={`alert ${isSuccess ? 'alert-success' : 'alert-danger'}`}>{message}</div>
      </div>
    </div>
  );
}

export default ConfirmEmail;