const COULEURS = ['#0d6efd', '#dc3545', '#198754', '#ffc107', '#6f42c1', '#fd7e14', '#20c997', '#6c757d', '#d63384'];

function montant(valeur) {
    return Number(valeur).toFixed(2) + ' TND';
}

async function chargerDashboard() {
    const res = await api('/api/dashboard');
    if (res.status === 401) { window.location.href = '/login.html'; return; }
    const d = await res.json();

    // F13 : totaux
    document.getElementById('revenus').textContent = montant(d.totalRevenus);
    document.getElementById('depenses').textContent = montant(d.totalDepenses);
    const solde = document.getElementById('solde');
    solde.textContent = montant(d.solde);
    if (Number(d.solde) < 0) solde.className = 'fs-3 fw-bold text-danger';

    // F14 : graphiques
    graphiqueRepartition(d.repartition);
    graphiqueEvolution(d.evolution);
}

// Graphique 1 : répartition des dépenses par catégorie (anneau)
function graphiqueRepartition(points) {
    if (points.length === 0) {
        document.getElementById('videRepartition').classList.remove('d-none');
        return;
    }
    new Chart(document.getElementById('graphRepartition'), {
        type: 'doughnut',
        data: {
            labels: points.map(p => p.label),
            datasets: [{ data: points.map(p => Number(p.total)), backgroundColor: COULEURS }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
}

// Graphique 2 : évolution mensuelle des dépenses (histogramme)
function graphiqueEvolution(points) {
    if (points.length === 0) {
        document.getElementById('videEvolution').classList.remove('d-none');
        return;
    }
    new Chart(document.getElementById('graphEvolution'), {
        type: 'bar',
        data: {
            labels: points.map(p => p.label),
            datasets: [{ label: 'Dépenses (TND)', data: points.map(p => Number(p.total)), backgroundColor: '#dc3545' }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } },
            plugins: { legend: { display: false } }
        }
    });
}

// F10 : carte « Alertes budgétaires » du mois en cours
async function chargerAlertes() {
    const mois = moisCourant();
    const res = await api('/api/budgets?mois=' + mois);
    if (!res.ok) return;
    afficherAlertes('alertes', await res.json(), { mois: mois, lien: true });
}

// Nom de l'utilisateur connecté
async function chargerNom() {
    const res = await api('/api/auth/me');
    if (res.ok) {
        const me = await res.json();
        document.getElementById('bienvenue').textContent = 'Bonjour ' + me.nom;
    }
}

chargerNom();
chargerAlertes();
chargerDashboard();