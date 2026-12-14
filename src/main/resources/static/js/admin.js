// Redirige si la session a expiré ou si le compte n'est pas administrateur
function accesRefuse(res) {
    if (res.status === 401) { window.location.href = '/login.html'; return true; }
    if (res.status === 403) { window.location.href = '/dashboard.html'; return true; }
    return false;
}

function bouton(texte, classe, action) {
    const b = document.createElement('button');
    b.className = 'btn btn-sm ' + classe;
    b.textContent = texte;
    b.addEventListener('click', action);
    return b;
}

// ===================== Page utilisateurs (F18, F19, F20) =====================
const usersBody = document.getElementById('usersBody');

if (usersBody) {
    async function chargerStats() {
        const res = await api('/api/admin/stats');
        if (accesRefuse(res)) return;
        const s = await res.json();
        document.getElementById('statEtudiants').textContent = s.nbEtudiants;
        document.getElementById('statTransactions').textContent = s.nbTransactions;
        document.getElementById('statCategories').textContent = s.nbCategories;
    }

    async function chargerUsers() {
        const res = await api('/api/admin/users');
        if (accesRefuse(res)) return;
        const users = await res.json();
        usersBody.innerHTML = '';
        users.forEach(u => {
            const tr = document.createElement('tr');
            [u.nom, u.email].forEach(texte => {
                const td = document.createElement('td');
                td.textContent = texte;
                tr.appendChild(td);
            });

            const tdRole = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = 'badge ' + (u.role === 'ADMIN' ? 'bg-dark' : 'bg-primary');
            badge.textContent = u.role === 'ADMIN' ? 'Administrateur' : 'Étudiant';
            tdRole.appendChild(badge);
            tr.appendChild(tdRole);

            const tdDate = document.createElement('td');
            tdDate.textContent = u.dateCreation ? new Date(u.dateCreation).toLocaleDateString('fr-FR') : '';
            tr.appendChild(tdDate);

            const tdAction = document.createElement('td');
            tdAction.className = 'text-end';
            if (u.role !== 'ADMIN') {
                tdAction.appendChild(bouton('Supprimer', 'btn-outline-danger', () => supprimerUser(u)));
            }
            tr.appendChild(tdAction);
            usersBody.appendChild(tr);
        });
    }

    async function supprimerUser(u) {
        if (!confirm('Supprimer ' + u.nom + ' ? Ses transactions, budgets et objectifs seront supprimés aussi.')) return;
        const res = await api('/api/admin/users/' + u.id, { method: 'DELETE' });
        if (res.ok) {
            showMessage('message', 'Utilisateur supprimé', 'success');
            chargerUsers();
            chargerStats();
        } else {
            const data = await res.json().catch(() => ({}));
            showMessage('message', data.message || 'Suppression impossible', 'danger');
        }
    }

    chargerStats();
    chargerUsers();
}

// ===================== Page liste des catégories (F17) =====================
const categoriesBody = document.getElementById('categoriesBody');

if (categoriesBody) {
    // Message de confirmation après un ajout ou une modification (page du formulaire)
    const MESSAGES = { ajoute: 'Catégorie ajoutée', modifie: 'Catégorie modifiée' };
    const msg = new URLSearchParams(window.location.search).get('msg');
    if (MESSAGES[msg]) {
        showMessage('message', MESSAGES[msg], 'success');
        history.replaceState(null, '', '/admin/categories.html'); // nettoie l'adresse
    }

    async function chargerCategories() {
        const res = await api('/api/admin/categories');
        if (accesRefuse(res)) return;
        const categories = await res.json();
        categoriesBody.innerHTML = '';
        categories.forEach(c => {
            const tr = document.createElement('tr');

            const tdNom = document.createElement('td');
            tdNom.textContent = c.nom;
            tr.appendChild(tdNom);

            const tdType = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = 'badge ' + (c.type === 'REVENU' ? 'bg-success' : 'bg-danger');
            badge.textContent = c.type === 'REVENU' ? 'Revenu' : 'Dépense';
            tdType.appendChild(badge);
            tr.appendChild(tdType);

            const tdActions = document.createElement('td');
            tdActions.className = 'text-end text-nowrap';
            const lienModif = document.createElement('a');
            lienModif.className = 'btn btn-sm btn-outline-primary me-1';
            lienModif.textContent = 'Modifier';
            lienModif.href = '/admin/categorie-form.html?id=' + c.id;
            tdActions.appendChild(lienModif);
            tdActions.appendChild(bouton('Supprimer', 'btn-outline-danger', () => supprimerCategorie(c)));
            tr.appendChild(tdActions);

            categoriesBody.appendChild(tr);
        });
    }

    async function supprimerCategorie(c) {
        if (!confirm('Supprimer la catégorie « ' + c.nom + ' » ?')) return;
        const res = await api('/api/admin/categories/' + c.id, { method: 'DELETE' });
        if (res.ok) {
            showMessage('message', 'Catégorie supprimée', 'success');
            chargerCategories();
        } else {
            const data = await res.json().catch(() => ({}));
            showMessage('message', data.message || 'Suppression impossible', 'danger');
        }
    }

    chargerCategories();
}