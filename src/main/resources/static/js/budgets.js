const moisInput = document.getElementById('mois');
const tbody = document.getElementById('tbody');

const params = new URLSearchParams(window.location.search);
const moisUrl = params.get('mois') || '';
moisInput.value = /^\d{4}-\d{2}$/.test(moisUrl) ? moisUrl : moisCourant();

// Message de confirmation après un ajout ou une modification (page du formulaire)
const MESSAGES = { ajoute: 'Budget ajouté', modifie: 'Budget modifié' };
if (MESSAGES[params.get('msg')]) {
    showMessage('message', MESSAGES[params.get('msg')], 'success');
    history.replaceState(null, '', '/budgets.html?mois=' + moisInput.value); // nettoie l'adresse
}

const ETATS = {
    OK:        { texte: 'Respecté',  classe: 'bg-success' },
    ATTENTION: { texte: 'Attention', classe: 'bg-warning text-dark' },
    DEPASSE:   { texte: 'Dépassé',   classe: 'bg-danger' }
};

async function charger() {
    const mois = moisInput.value;
    if (!mois) return;
    document.getElementById('btnNouveau').href = '/budget-form.html?mois=' + encodeURIComponent(mois);

    const res = await api('/api/budgets?mois=' + mois);
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const budgets = await res.json();
    afficherBudgets(budgets, mois);

    // La pastille du menu concerne le mois en cours
    if (mois === moisCourant() && window.majBadgeBudgets) window.majBadgeBudgets(budgets);
}

function afficherBudgets(budgets, mois) {
    tbody.innerHTML = '';
    document.getElementById('vide').classList.toggle('d-none', budgets.length > 0);

    budgets.forEach(b => {
        const statut = statutBudget(b);
        const tr = document.createElement('tr');

        const tdNom = document.createElement('td');
        tdNom.textContent = b.categorieNom;
        tr.appendChild(tdNom);

        const tdMax = document.createElement('td');
        tdMax.className = 'text-end';
        tdMax.textContent = Number(b.montantMax).toFixed(2) + ' TND';
        tr.appendChild(tdMax);

        const tdDep = document.createElement('td');
        tdDep.className = 'text-end';
        tdDep.textContent = Number(b.depense).toFixed(2) + ' TND';
        tr.appendChild(tdDep);

        // Barre de progression : verte, orange à partir du seuil d'attention, rouge si dépassé
        const tdBar = document.createElement('td');
        tdBar.style.minWidth = '160px';
        const progress = document.createElement('div');
        progress.className = 'progress';
        const bar = document.createElement('div');
        bar.className = 'progress-bar ' + (statut.code === 'DEPASSE' ? 'bg-danger'
            : statut.code === 'ATTENTION' ? 'bg-warning' : 'bg-success');
        bar.style.width = Math.min(statut.pct, 100) + '%';
        bar.textContent = statut.pct + ' %';
        progress.appendChild(bar);
        tdBar.appendChild(progress);
        tr.appendChild(tdBar);

        // État : Respecté / Attention / Dépassé
        const tdEtat = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'badge ' + ETATS[statut.code].classe;
        badge.textContent = ETATS[statut.code].texte;
        tdEtat.appendChild(badge);
        tr.appendChild(tdEtat);

        const tdActions = document.createElement('td');
        tdActions.className = 'text-end text-nowrap';
        const lienModif = document.createElement('a');
        lienModif.className = 'btn btn-sm btn-outline-primary me-1';
        lienModif.textContent = 'Modifier';
        lienModif.href = '/budget-form.html?id=' + b.id + '&mois=' + encodeURIComponent(mois);
        const btnSupp = document.createElement('button');
        btnSupp.className = 'btn btn-sm btn-outline-danger';
        btnSupp.textContent = 'Supprimer';
        btnSupp.addEventListener('click', () => supprimer(b.id));
        tdActions.appendChild(lienModif);
        tdActions.appendChild(btnSupp);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}

async function supprimer(id) {
    if (!confirm('Supprimer ce budget ?')) return;
    const res = await api('/api/budgets/' + id, { method: 'DELETE' });
    if (res.ok) {
        showMessage('message', 'Budget supprimé', 'success');
        charger();
    } else {
        showMessage('message', 'Suppression impossible', 'danger');
    }
}

moisInput.addEventListener('change', charger);
charger();