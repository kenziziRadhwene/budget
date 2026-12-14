let editId = null;

const form = document.getElementById('objectifForm');

// Mode modification : on retrouve l'objectif dans la liste
async function chargerObjectif() {
    const res = await api('/api/objectifs');
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const liste = res.ok ? await res.json() : [];
    const o = liste.find(x => x.id === editId);
    if (!o) {
        showMessage('message', 'Objectif introuvable', 'danger');
        return;
    }
    document.getElementById('titre').value = o.titre;
    document.getElementById('montantVise').value = o.montantVise;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        titre: document.getElementById('titre').value.trim(),
        montantVise: Number(document.getElementById('montantVise').value)
    };

    if (body.titre === '') return showMessage('message', 'Le titre est obligatoire', 'danger');
    if (!(body.montantVise > 0)) return showMessage('message', 'Le montant visé doit être supérieur à 0', 'danger');

    const url = editId ? '/api/objectifs/' + editId : '/api/objectifs';
    const method = editId ? 'PUT' : 'POST';

    const res = await api(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    if (res.ok) {
        showMessage('message', editId ? 'Objectif modifié' : 'Objectif créé', 'success');
        setTimeout(() => window.location.href = '/objectifs.html', 800);
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
});

(async function init() {
    const params = new URLSearchParams(window.location.search);
    editId = params.get('id') ? Number(params.get('id')) : null;

    if (editId) {
        document.getElementById('formTitre').textContent = 'Modifier l\'objectif';
        document.getElementById('btnSubmit').textContent = 'Enregistrer';
        await chargerObjectif();
    }
})();