const params = new URLSearchParams(window.location.search);
const editId = params.get('id') ? Number(params.get('id')) : null;
const moisUrl = params.get('mois') || '';
const moisDepart = /^\d{4}-\d{2}$/.test(moisUrl) ? moisUrl : moisCourant();

const form = document.getElementById('budgetForm');
const moisInput = document.getElementById('mois');
const select = document.getElementById('categorieId');

moisInput.value = moisDepart;

async function chargerCategories() {
    const res = await api('/api/categories');
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const categories = await res.json();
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

// Mode modification : on retrouve le budget dans la liste du mois
async function chargerBudget() {
    const res = await api('/api/budgets?mois=' + moisDepart);
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const budgets = res.ok ? await res.json() : [];
    const b = budgets.find(x => x.id === editId);
    if (!b) {
        showMessage('message', 'Budget introuvable', 'danger');
        form.classList.add('d-none');
        return;
    }
    select.value = b.categorieId;
    select.disabled = true;   // on modifie seulement le montant
    moisInput.disabled = true;
    document.getElementById('montantMax').value = b.montantMax;
    document.getElementById('formTitre').textContent = 'Modifier le budget : ' + b.categorieNom;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        categorieId: Number(select.value),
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
        window.location.href = '/budgets.html?mois=' + body.mois + '&msg=' + (editId ? 'modifie' : 'ajoute');
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
});

(async function init() {
    await chargerCategories();
    if (editId) await chargerBudget();
})();