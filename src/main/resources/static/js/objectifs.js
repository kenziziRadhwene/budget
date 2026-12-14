let editId = null;

const form = document.getElementById('objectifForm');
const tbody = document.getElementById('tbody');

async function charger() {
    const res = await api('/api/objectifs');
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    afficher(await res.json());
}

function afficher(objectifs) {
    tbody.innerHTML = '';
    document.getElementById('vide').classList.toggle('d-none', objectifs.length > 0);
    objectifs.forEach(o => {
        const vise = Number(o.montantVise);
        const epargne = Number(o.montantEpargne);
        const pct = Math.round(epargne / vise * 100);

        const tr = document.createElement('tr');

        const tdTitre = document.createElement('td');
        tdTitre.textContent = o.titre;
        tr.appendChild(tdTitre);

        const tdVise = document.createElement('td');
        tdVise.className = 'text-end';
        tdVise.textContent = vise.toFixed(2) + ' TND';
        tr.appendChild(tdVise);

        // F12 : mise à jour de la somme épargnée
        const tdEpargne = document.createElement('td');
        tdEpargne.style.minWidth = '190px';
        const group = document.createElement('div');
        group.className = 'input-group input-group-sm';
        const input = document.createElement('input');
        input.type = 'number';
        input.step = '0.01';
        input.min = '0';
        input.className = 'form-control';
        input.value = epargne.toFixed(2);
        const btnOk = document.createElement('button');
        btnOk.type = 'button';
        btnOk.className = 'btn btn-outline-success';
        btnOk.textContent = 'Mettre à jour';
        btnOk.addEventListener('click', () => mettreAJourEpargne(o.id, input.value));
        group.appendChild(input);
        group.appendChild(btnOk);
        tdEpargne.appendChild(group);
        tr.appendChild(tdEpargne);

        // Barre de progression : verte quand l'objectif est atteint
        const tdBar = document.createElement('td');
        tdBar.style.minWidth = '160px';
        const progress = document.createElement('div');
        progress.className = 'progress';
        const bar = document.createElement('div');
        bar.className = 'progress-bar ' + (pct >= 100 ? 'bg-success' : 'bg-primary');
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
        btnModif.addEventListener('click', () => preparerModification(o));
        const btnSupp = document.createElement('button');
        btnSupp.className = 'btn btn-sm btn-outline-danger';
        btnSupp.textContent = 'Supprimer';
        btnSupp.addEventListener('click', () => supprimer(o.id));
        tdActions.appendChild(btnModif);
        tdActions.appendChild(btnSupp);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}

async function mettreAJourEpargne(id, valeur) {
    if (valeur === '' || Number(valeur) < 0) {
        return showMessage('message', 'Saisissez un montant épargné valide (0 ou plus)', 'danger');
    }
    const res = await api('/api/objectifs/' + id + '/epargne', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ montantEpargne: Number(valeur) })
    });
    if (res.ok) {
        showMessage('message', 'Épargne mise à jour', 'success');
        charger();
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
}

function reinitialiserFormulaire() {
    editId = null;
    form.reset();
    document.getElementById('formTitre').textContent = 'Créer un objectif d\'épargne';
    document.getElementById('btnSubmit').textContent = 'Créer';
    document.getElementById('btnAnnuler').classList.add('d-none');
}

function preparerModification(o) {
    editId = o.id;
    document.getElementById('titre').value = o.titre;
    document.getElementById('montantVise').value = o.montantVise;
    document.getElementById('formTitre').textContent = 'Modifier l\'objectif';
    document.getElementById('btnSubmit').textContent = 'Enregistrer';
    document.getElementById('btnAnnuler').classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function supprimer(id) {
    if (!confirm('Supprimer cet objectif ?')) return;
    const res = await api('/api/objectifs/' + id, { method: 'DELETE' });
    if (res.ok) charger();
    else showMessage('message', 'Suppression impossible', 'danger');
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        titre: document.getElementById('titre').value.trim(),
        montantVise: Number(document.getElementById('montantVise').value)
    };
    if (body.titre === '') return showMessage('message', 'Le titre est obligatoire', 'danger');
    if (!(body.montantVise > 0)) return showMessage('message', 'Le montant visé doit être supérieur à 0', 'danger');

    const res = await api(editId ? '/api/objectifs/' + editId : '/api/objectifs', {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    if (res.ok) {
        showMessage('message', editId ? 'Objectif modifié' : 'Objectif créé', 'success');
        reinitialiserFormulaire();
        charger();
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
});

document.getElementById('btnAnnuler').addEventListener('click', reinitialiserFormulaire);

reinitialiserFormulaire();
charger();