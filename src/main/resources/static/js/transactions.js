let categories = [];
const tbody = document.getElementById('tbody');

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

    const btnModif = document.createElement('a');
    btnModif.className = 'btn btn-sm btn-outline-primary me-1';
    btnModif.textContent = 'Modifier';
    btnModif.href = '/transaction-form.html?id=' + t.id;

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

async function supprimer(id) {
  if (!confirm('Supprimer cette transaction ?')) return;
  const res = await api('/api/transactions/' + id, { method: 'DELETE' });
  if (res.ok) chargerTransactions();
  else showMessage('message', 'Suppression impossible', 'danger');
}

document.getElementById('btnFiltrer').addEventListener('click', chargerTransactions);
document.getElementById('btnReset').addEventListener('click', () => {
  document.getElementById('filtres').reset();
  chargerTransactions();
});

(async function init() {
  await chargerCategories();
  await chargerTransactions();
})();