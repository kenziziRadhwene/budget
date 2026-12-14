let editId = null;

const form = document.getElementById('budgetForm');
const moisInput = document.getElementById('mois');
const tbody = document.getElementById('tbody');

moisInput.value = moisCourant();

async function chargerCategories() {
    const res = await api('/api/categories');
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const categories = await res.json();
    const select = document.getElementById('categorieId');
    select.innerHTML = '';
    const first = document.createElement('option');
    first.value = '';
    first.textContent = 'Choisir...';
    select.appendChild(first);
    // Un budget concerne seulement les catégories de dépense
    categories.filter(c => c.type === 'DEPENSE').forEach(c => {
        const o = document.createElement('option');
        o.value = c.id;
        o.textContent = c.nom;
        select.appendChild(o);
    });
}

async function charger() {
    const mois = moisInput.value;
    if (!mois) return;
    const res = await api('/api/budgets?mois=' + mois);
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const budgets = await res.json();

    // F10 : carte d'alertes (même composant que le dashboard)
    afficherAlertes('alertes', budgets, { mois: mois, lien: false });
    afficherBudgets(budgets);

    // La pastille du menu concerne le mois en cours
    if (mois === moisCourant() && window.majBadgeBudgets) window.majBadgeBudgets(budgets);
}

function afficherBudgets(budgets) {
    tbody.innerHTML = '';
    document.getElementById('vide').classList.toggle('d-none', budgets.length > 0);
    budgets.forEach(b => {
        const max = Number(b.montantMax);
        const depense = Number(b.depense);
        const pct = Math.round(depense / max * 100);

        const tr = document.createElement('tr');

        const tdNom = document.createElement('td');
        tdNom.textContent = b.categorieNom;
        tr.appendChild(tdNom);

        const tdMax = document.createElement('td');
        tdMax.className = 'text-end';
        tdMax.textContent = max.toFixed(2) + ' TND';
        tr.appendChild(tdMax);

        const tdDep = document.createElement('td');
        tdDep.className = 'text-end';
        tdDep.textContent = depense.toFixed(2) + ' TND';
        tr.appendChild(tdDep);

        // Barre de progression : verte, orange à partir du seuil d'attention, rouge si dépassé
        const statut = statutBudget(b);
        const tdBar = document.createElement('td');
        tdBar.style.minWidth = '160px';
        const progress = document.createElement('div');
        progress.className = 'progress';
        const bar = document.createElement('div');
        bar.className = 'progress-bar ' + (statut.code === 'DEPASSE' ? 'bg-danger'
            : statut.code === 'ATTENTION' ? 'bg-warning' : 'bg-success');
        bar.style.width = Math.min(pct, 100) + '%';
        bar.textContent = pct + ' %';
        progress.appendChild(bar);
        tdBar.appendChild(progress);
        tr.appendChild(tdBar);

        const tdActions = document.createElement('td');
        tdActions.className = 'text-end text-nowrap';
        const btnModif = document.createElement('button');
        btnModif.className = 'btn btn-sm btn-outline-primary me-1';
        btnModif.textContent = 'Modifier';
        btnModif.addEventListener('click', () => preparerModification(b));
        const btnSupp = document.createElement('button');
        btnSupp.className = 'btn btn-sm btn-outline-danger';
        btnSupp.textContent = 'Supprimer';
        btnSupp.addEventListener('click', () => supprimer(b.id));
        tdActions.appendChild(btnModif);
        tdActions.appendChild(btnSupp);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}

function reinitialiserFormulaire() {
    editId = null;
    form.reset();
    document.getElementById('categorieId').disabled = false;
    document.getElementById('formTitre').textContent = 'Définir un budget pour le mois choisi';
    document.getElementById('btnSubmit').textContent = 'Ajouter';
    document.getElementById('btnAnnuler').classList.add('d-none');
}

function preparerModification(b) {
    editId = b.id;
    const select = document.getElementById('categorieId');
    select.value = b.categorieId;
    select.disabled = true; // on modifie seulement le montant
    document.getElementById('montantMax').value = b.montantMax;
    document.getElementById('formTitre').textContent = 'Modifier le budget : ' + b.categorieNom;
    document.getElementById('btnSubmit').textContent = 'Enregistrer';
    document.getElementById('btnAnnuler').classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function supprimer(id) {
    if (!confirm('Supprimer ce budget ?')) return;
    const res = await api('/api/budgets/' + id, { method: 'DELETE' });
    if (res.ok) charger();
    else showMessage('message', 'Suppression impossible', 'danger');
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        categorieId: Number(document.getElementById('categorieId').value),
        mois: moisInput.value,
        montantMax: Number(document.getElementById('montantMax').value)
    };
    if (!body.mois) return showMessage('message', 'Choisissez un mois', 'danger');
    if (!body.categorieId) return showMessage('message', 'Choisissez une catégorie', 'danger');
    if (!(body.montantMax > 0)) return showMessage('message', 'Le montant doit être supérieur à 0', 'danger');

    const res = await api(editId ? '/api/budgets/' + editId : '/api/budgets', {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    if (res.ok) {
        showMessage('message', editId ? 'Budget modifié' : 'Budget ajouté', 'success');
        reinitialiserFormulaire();
        charger();
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
});

document.getElementById('btnAnnuler').addEventListener('click', reinitialiserFormulaire);
moisInput.addEventListener('change', () => { reinitialiserFormulaire(); charger(); });

(async function init() {
    reinitialiserFormulaire();
    await chargerCategories();
    await charger();
})();