let categories = [];
let editId = null;

const form = document.getElementById('transactionForm');

function remplirSelect(select) {
    select.innerHTML = '<option value="">Choisir...</option>';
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
    remplirSelect(document.getElementById('categorieId'));
}

// Mode modification : on retrouve la transaction dans la liste
async function chargerTransaction() {
    const res = await api('/api/transactions');
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const liste = res.ok ? await res.json() : [];
    const t = liste.find(x => x.id === editId);
    if (!t) {
        showMessage('message', 'Transaction introuvable', 'danger');
        return;
    }
    document.getElementById('categorieId').value = t.categorieId;
    document.getElementById('montant').value = t.montant;
    document.getElementById('dateTransaction').value = t.dateTransaction;
    document.getElementById('description').value = t.description || '';
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        categorieId: Number(document.getElementById('categorieId').value),
        montant: Number(document.getElementById('montant').value),
        dateTransaction: document.getElementById('dateTransaction').value,
        description: document.getElementById('description').value.trim()
    };

    if (!body.categorieId) return showMessage('message', 'Choisissez une catégorie', 'danger');
    if (!(body.montant > 0)) return showMessage('message', 'Le montant doit être supérieur à 0', 'danger');
    if (!body.dateTransaction) return showMessage('message', 'La date est obligatoire', 'danger');

    const url = editId ? '/api/transactions/' + editId : '/api/transactions';
    const method = editId ? 'PUT' : 'POST';

    const res = await api(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    if (res.ok) {
        showMessage('message', editId ? 'Transaction modifiée' : 'Transaction ajoutée', 'success');
        setTimeout(() => window.location.href = '/transactions.html', 800);
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
});

(async function init() {
    const params = new URLSearchParams(window.location.search);
    editId = params.get('id') ? Number(params.get('id')) : null;

    if (editId) {
        document.getElementById('formTitre').textContent = 'Modifier la transaction';
        document.getElementById('btnSubmit').textContent = 'Enregistrer';
    } else {
        document.getElementById('dateTransaction').value = new Date().toISOString().slice(0, 10);
    }

    await chargerCategories();
    if (editId) await chargerTransaction();
})();