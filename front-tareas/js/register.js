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


function validateRegister(name, email, password) {
  const errors = {};
  if (!name.trim()) {
    errors.name = 'El nombre es requerido';
  } else if (name.trim().length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres';
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name.trim())) {
    errors.name = 'El nombre solo puede contener letras y espacios';
  }

  if (!email.trim()) {
    errors.email = 'El email es requerido';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'El email no tiene un formato válido';
  }

  if (!password) {
    errors.password = 'La contraseña es requerida';
  } else if (password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres';
  }

  return errors;
}


function clearErrors() {
  ['error-msg', 'name-error', 'email-error', 'password-error'].forEach(id => {
    const el = document.getElementById(id);
    el.textContent = '';
    el.classList.add('hidden');
  });
  // Reset input borders
  ['name', 'email', 'password'].forEach(id => {
    document.getElementById(id).classList.remove('border-red-500/70');
  });
}

function showFieldError(field, message) {
  const errEl = document.getElementById(`${field}-error`);
  const input = document.getElementById(field);
  if (errEl) { errEl.textContent = message; errEl.classList.remove('hidden'); }
  if (input)  { input.classList.add('border-red-500/70'); }
}

function showGeneralError(message) {
  const el = document.getElementById('error-msg');
  el.textContent = message;
  el.classList.remove('hidden');
}

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const btn      = document.getElementById('submit-btn');
  const name     = document.getElementById('name').value;
  const email    = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  const clientErrors = validateRegister(name, email, password);
  if (Object.keys(clientErrors).length) {
    Object.entries(clientErrors).forEach(([field, msg]) => showFieldError(field, msg));
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Registrando...';

  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), password })
    });

    const data = await res.json();

    if (res.ok) {
      window.location.href = 'login.html';
      return;
    }

    // Server returned field errors object (Zod)
    if (data.errors && typeof data.errors === 'object') {
      Object.entries(data.errors).forEach(([field, msg]) => showFieldError(field, msg));
      return;
    }

    // Generic server error
    showGeneralError(data.error || 'Error al registrarse');
  } catch {
    showGeneralError('Error de conexión. Verifica tu red e inténtalo de nuevo.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Registrarse';
  }
});
