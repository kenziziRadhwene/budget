let categories = [];
let editId = null;

const form = document.getElementById('transactionForm');
const tbody = document.getElementById('tbody');

// Remplit une liste déroulante avec les catégories
function remplirSelect(select, premiereOption) {
  select.innerHTML = '';
  const first = document.createElement('option');
  first.value = '';
  first.textContent = premiereOption;
  select.appendChild(first);
  categories.forEach(c => {
    const o = document.createElement('option');
    o.value = c.id;
    o.textContent = c.nom + ' (' + (c.type === 'REVENU' ? 'revenu' : 'dépense') + ')';
    select.appendChild(o);
  });
}

async function chargerCategories() {
  const res = await api('/api/categories');
  if (res.status === 401) { window.location.href = '/login.html'; return; }
  categories = await res.json();
  remplirSelect(document.getElementById('categorieId'), 'Choisir...');
  remplirSelect(document.getElementById('fCategorie'), 'Toutes');
}

async function chargerTransactions() {
  const params = new URLSearchParams();
  const f = id => document.getElementById(id).value;
  if (f('fCategorie')) params.append('categorieId', f('fCategorie'));
  if (f('fType')) params.append('type', f('fType'));
  if (f('fDebut')) params.append('dateDebut', f('fDebut'));
  if (f('fFin')) params.append('dateFin', f('fFin'));

  const res = await api('/api/transactions?' + params.toString());
  if (res.status === 401) { window.location.href = '/login.html'; return; }
  afficher(await res.json());
}

function cellule(tr, texte) {
  const td = document.createElement('td');
  td.textContent = texte;
  tr.appendChild(td);
  return td;
}

function afficher(liste) {
  tbody.innerHTML = '';
  document.getElementById('vide').classList.toggle('d-none', liste.length > 0);
  liste.forEach(t => {
    const tr = document.createElement('tr');
    cellule(tr, t.dateTransaction);
    cellule(tr, t.categorieNom);

    const tdType = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'badge ' + (t.type === 'REVENU' ? 'bg-success' : 'bg-danger');
    badge.textContent = t.type === 'REVENU' ? 'Revenu' : 'Dépense';
    tdType.appendChild(badge);
    tr.appendChild(tdType);

    const tdMontant = cellule(tr, Number(t.montant).toFixed(2) + ' TND');
    tdMontant.className = 'text-end';
    cellule(tr, t.description || '');

    const tdActions = document.createElement('td');
    tdActions.className = 'text-end text-nowrap';
    const btnModif = document.createElement('button');
    btnModif.className = 'btn btn-sm btn-outline-primary me-1';
    btnModif.textContent = 'Modifier';
    btnModif.addEventListener('click', () => preparerModification(t));
    const btnSupp = document.createElement('button');
    btnSupp.className = 'btn btn-sm btn-outline-danger';
    btnSupp.textContent = 'Supprimer';
    btnSupp.addEventListener('click', () => supprimer(t.id));
    tdActions.appendChild(btnModif);
    tdActions.appendChild(btnSupp);
    tr.appendChild(tdActions);

    tbody.appendChild(tr);
  });
}

function reinitialiserFormulaire() {
  editId = null;
  form.reset();
  document.getElementById('dateTransaction').value = new Date().toISOString().slice(0, 10);
  document.getElementById('formTitre').textContent = 'Ajouter une transaction';
  document.getElementById('btnSubmit').textContent = 'Ajouter';
  document.getElementById('btnAnnuler').classList.add('d-none');
}

function preparerModification(t) {
  editId = t.id;
  document.getElementById('categorieId').value = t.categorieId;
  document.getElementById('montant').value = t.montant;
  document.getElementById('dateTransaction').value = t.dateTransaction;
  document.getElementById('description').value = t.description || '';
  document.getElementById('formTitre').textContent = 'Modifier la transaction';
  document.getElementById('btnSubmit').textContent = 'Enregistrer';
  document.getElementById('btnAnnuler').classList.remove('d-none');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function supprimer(id) {
  if (!confirm('Supprimer cette transaction ?')) return;
  const res = await api('/api/transactions/' + id, { method: 'DELETE' });
  if (res.ok) chargerTransactions();
  else showMessage('message', 'Suppression impossible', 'danger');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    categorieId: Number(document.getElementById('categorieId').value),
    montant: Number(document.getElementById('montant').value),
    dateTransaction: document.getElementById('dateTransaction').value,
    description: document.getElementById('description').value.trim()
  };
  // Validation côté client
  if (!body.categorieId) return showMessage('message', 'Choisissez une catégorie', 'danger');
  if (!(body.montant > 0)) return showMessage('message', 'Le montant doit être supérieur à 0', 'danger');
  if (!body.dateTransaction) return showMessage('message', 'La date est obligatoire', 'danger');

  const res = await api(editId ? '/api/transactions/' + editId : '/api/transactions', {
    method: editId ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (res.ok) {
    showMessage('message', editId ? 'Transaction modifiée' : 'Transaction ajoutée', 'success');
    reinitialiserFormulaire();
    chargerTransactions();
  } else {
    const data = await res.json().catch(() => ({}));
    showMessage('message', data.message || 'Erreur', 'danger');
  }
});

document.getElementById('btnAnnuler').addEventListener('click', reinitialiserFormulaire);
document.getElementById('btnFiltrer').addEventListener('click', chargerTransactions);
document.getElementById('btnReset').addEventListener('click', () => {
  document.getElementById('filtres').reset();
  chargerTransactions();
});

(async function init() {
  reinitialiserFormulaire();
  await chargerCategories();
  await chargerTransactions();
})();
