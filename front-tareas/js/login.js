const API = 'http://localhost:3000/api';

const passwordInput = document.getElementById('password');
const toggleBtn     = document.getElementById('toggle-password');
const iconEye       = document.getElementById('icon-eye');
const iconEyeOff    = document.getElementById('icon-eye-off');

toggleBtn.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  iconEye.classList.toggle('hidden', isHidden);
  iconEyeOff.classList.toggle('hidden', !isHidden);
  toggleBtn.setAttribute('aria-label', isHidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
});

// If already logged in, redirect to dashboard
if (localStorage.getItem('token')) {
  window.location.href = 'dashboard.html';
}

function clearErrors() {
  const errorMsg = document.getElementById('error-msg');
  errorMsg.textContent = '';
  errorMsg.classList.add('hidden');
  ['email', 'password'].forEach(id => {
    document.getElementById(id).classList.remove('border-red-500/70');
  });
}

function showGeneralError(message) {
  const el = document.getElementById('error-msg');
  el.textContent = message;
  el.classList.remove('hidden');
}

function validateLogin(email, password) {
  const errors = {};
  if (!email.trim()) {
    errors.email = 'El email es requerido';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'El email no tiene un formato válido';
  }
  if (!password) {
    errors.password = 'La contraseña es requerida';
  }
  return errors;
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const btn      = document.getElementById('submit-btn');
  const email    = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  const clientErrors = validateLogin(email, password);
  if (Object.keys(clientErrors).length) {
    if (clientErrors.email) {
      const el = document.getElementById('email-error');
      if (el) { el.textContent = clientErrors.email; el.classList.remove('hidden'); }
      document.getElementById('email').classList.add('border-red-500/70');
    }
    if (clientErrors.password) {
      const el = document.getElementById('password-error');
      if (el) { el.textContent = clientErrors.password; el.classList.remove('hidden'); }
      document.getElementById('password').classList.add('border-red-500/70');
    }
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Iniciando sesión...';

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem('token', data.token);
      window.location.href = 'dashboard.html';
      return;
    }

    if (data.errors && typeof data.errors === 'object') {
      Object.entries(data.errors).forEach(([field, msg]) => {
        const errEl = document.getElementById(`${field}-error`);
        const input = document.getElementById(field);
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
        if (input)  { input.classList.add('border-red-500/70'); }
      });
      return;
    }

    showGeneralError(data.error || 'Error al iniciar sesión');
  } catch {
    showGeneralError('Error de conexión. Verifica tu red e inténtalo de nuevo.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Iniciar sesión';
  }
});
