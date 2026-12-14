// Utilise accesRefuse() défini dans admin.js (chargé avant ce fichier)
const params = new URLSearchParams(window.location.search);
const editId = params.get('id') ? Number(params.get('id')) : null;

const form = document.getElementById('categorieForm');
const nomInput = document.getElementById('nom');
const typeSelect = document.getElementById('type');

// Mode modification : on retrouve la catégorie dans la liste
async function chargerCategorie() {
    const res = await api('/api/admin/categories');
    if (accesRefuse(res)) return;
    const liste = res.ok ? await res.json() : [];
    const c = liste.find(x => x.id === editId);
    if (!c) {
        showMessage('message', 'Catégorie introuvable', 'danger');
        form.classList.add('d-none');
        return;
    }
    nomInput.value = c.nom;
    typeSelect.value = c.type;
    typeSelect.disabled = true; // le type ne se modifie pas
    document.getElementById('aideType').classList.remove('d-none');
    document.getElementById('formTitre').textContent = 'Modifier la catégorie : ' + c.nom;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = { nom: nomInput.value.trim(), type: typeSelect.value };
    if (body.nom === '') return showMessage('message', 'Le nom est obligatoire', 'danger');

    const res = await api(editId ? '/api/admin/categories/' + editId : '/api/admin/categories', {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    if (accesRefuse(res)) return;
    if (res.ok) {
        window.location.href = '/admin/categories.html?msg=' + (editId ? 'modifie' : 'ajoute');
    } else {
        const data = await res.json().catch(() => ({}));
        showMessage('message', data.message || 'Erreur', 'danger');
    }
});

if (editId) chargerCategorie();