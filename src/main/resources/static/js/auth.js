// ===== Utilitaires partagés par toutes les pages =====

async function csrfToken() {
  const r = await fetch('/api/auth/csrf');
  return (await r.json()).token;
}

// fetch avec jeton CSRF automatique pour POST / PUT / DELETE
async function api(url, options = {}) {
  options.headers = options.headers || {};
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET') options.headers['X-XSRF-TOKEN'] = await csrfToken();
  return fetch(url, options);
}

async function logout() {
  await api('/api/auth/logout', { method: 'POST' });
  window.location.href = '/login.html';
}

function showMessage(id, text, type) {
  const box = document.getElementById(id);
  box.textContent = text;
  box.className = 'alert alert-' + type;
  box.classList.remove('d-none');
}

// ===== Alertes budgétaires : 3 états, partagés par le dashboard, la page Budgets et le menu =====
const SEUIL_ATTENTION = 80; // pourcentage du budget à partir duquel on prévient

function statutBudget(b) {
  const max = Number(b.montantMax);
  const depense = Number(b.depense);
  const ratio = max > 0 ? depense / max * 100 : 0;
  const pct = Math.round(ratio);
  if (depense > max) return { code: 'DEPASSE', pct };
  if (ratio >= SEUIL_ATTENTION) return { code: 'ATTENTION', pct };
  return { code: 'OK', pct };
}

// Mois courant au format AAAA-MM (heure locale)
function moisCourant() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

// ===== Connexion =====
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = new URLSearchParams({
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value
    });
    const res = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    if (res.ok) {
      const data = await res.json();
      window.location.href = data.role === 'ADMIN' ? '/admin/users.html' : '/dashboard.html';
    } else {
      showMessage('message', 'Email ou mot de passe incorrect', 'danger');
    }
  });
}

// ===== Inscription =====
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nom = document.getElementById('nom').value.trim();
    const email = document.getElementById('email').value.trim();
    const motDePasse = document.getElementById('motDePasse').value;
    if (nom === '' || email === '' || motDePasse.length < 6) {
      showMessage('message', 'Remplissez tous les champs (mot de passe : 6 caractères minimum)', 'danger');
      return;
    }
    const res = await api('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom, email, motDePasse })
    });
    const data = await res.json();
    if (res.ok) {
      showMessage('message', 'Compte créé, redirection...', 'success');
      setTimeout(() => window.location.href = '/login.html', 1200);
    } else {
      showMessage('message', data.message || 'Erreur', 'danger');
    }
  });
}