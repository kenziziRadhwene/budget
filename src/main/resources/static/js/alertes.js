// ===== Carte « Alertes budgétaires » (dashboard et page Budgets) =====
(function () {
    function noeud(tag, classe, texte) {
        const e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texte !== undefined) e.textContent = texte;
        return e;
    }

    function libelleMois(mois) {
        const [annee, m] = mois.split('-').map(Number);
        return new Date(annee, m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    }

    // Une ligne = un budget en alerte : gravité, catégorie, montants, barre, pourcentage
    function ligne(budget, statut, avecLien) {
        const depasse = statut.code === 'DEPASSE';

        const li = noeud('li', 'list-group-item');
        const row = noeud('div', 'row align-items-center g-3');

        const colEtat = noeud('div', 'col-auto');
        colEtat.appendChild(noeud('span', 'badge ' + (depasse ? 'bg-danger' : 'bg-warning text-dark'),
            depasse ? 'Dépassé' : 'Attention'));

        const colInfo = noeud('div', 'col');
        colInfo.appendChild(noeud('div', 'fw-semibold', budget.categorieNom));
        colInfo.appendChild(noeud('div', 'small text-muted',
            Number(budget.depense).toFixed(2) + ' / ' + Number(budget.montantMax).toFixed(2) + ' TND'));
        const progress = noeud('div', 'progress alert-progress mt-2');
        const bar = noeud('div', 'progress-bar ' + (depasse ? 'bg-danger' : 'bg-warning'));
        bar.style.width = Math.min(statut.pct, 100) + '%';
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-valuenow', String(statut.pct));
        bar.setAttribute('aria-valuemin', '0');
        bar.setAttribute('aria-valuemax', '100');
        progress.appendChild(bar);
        colInfo.appendChild(progress);

        const colPct = noeud('div', 'col-auto text-end');
        colPct.appendChild(noeud('div', 'fw-bold ' + (depasse ? 'text-danger' : 'text-attention'), statut.pct + ' %'));

        row.append(colEtat, colInfo, colPct);

        if (avecLien) {
            const colLien = noeud('div', 'col-auto');
            const a = noeud('a', 'btn btn-sm btn-outline-secondary', 'Voir le budget');
            a.href = '/budgets.html';
            colLien.appendChild(a);
            row.appendChild(colLien);
        }

        li.appendChild(row);
        return li;
    }

    function messageVide(icone, classeIcone, texte, avecLien) {
        const corps = noeud('div', 'card-body d-flex align-items-center gap-3');
        corps.appendChild(noeud('i', 'bi ' + icone + ' fs-4 ' + classeIcone));
        const t = noeud('div', 'flex-grow-1', texte);
        corps.appendChild(t);
        if (avecLien) {
            const a = noeud('a', 'btn btn-sm btn-outline-primary', 'Définir un budget');
            a.href = '/budgets.html';
            corps.appendChild(a);
        }
        return corps;
    }

    // conteneur : id ou élément ; budgets : liste renvoyée par /api/budgets ; options : { mois, lien }
    window.afficherAlertes = function (conteneur, budgets, options) {
        const opt = Object.assign({ mois: moisCourant(), lien: true }, options);
        const zone = typeof conteneur === 'string' ? document.getElementById(conteneur) : conteneur;
        zone.innerHTML = '';

        // Budgets en alerte : « Dépassé » d'abord, puis par pourcentage décroissant
        const alertes = budgets
            .map(b => ({ budget: b, statut: statutBudget(b) }))
            .filter(x => x.statut.code !== 'OK')
            .sort((a, b) => (Number(b.statut.code === 'DEPASSE') - Number(a.statut.code === 'DEPASSE'))
                || (b.statut.pct - a.statut.pct));

        const carte = noeud('div', 'card shadow-sm alert-card');

        // En-tête
        const entete = noeud('div', 'card-header bg-white d-flex align-items-center gap-2');
        entete.appendChild(noeud('i', 'bi bi-bell'));
        entete.appendChild(noeud('span', 'fw-semibold', 'Alertes budgétaires'));
        entete.appendChild(noeud('span', 'text-muted small', '· ' + libelleMois(opt.mois)));
        if (alertes.length > 0) {
            const depasse = alertes.some(x => x.statut.code === 'DEPASSE');
            entete.appendChild(noeud('span',
                'badge rounded-pill ms-auto ' + (depasse ? 'bg-danger' : 'bg-warning text-dark'),
                String(alertes.length)));
        }
        carte.appendChild(entete);

        // Corps
        if (budgets.length === 0) {
            carte.appendChild(messageVide('bi-info-circle', 'text-muted', 'Aucun budget défini pour ce mois.', opt.lien));
        } else if (alertes.length === 0) {
            carte.appendChild(messageVide('bi-check-circle-fill', 'text-success',
                'Tous vos budgets sont respectés ce mois-ci.', false));
        } else {
            const liste = noeud('ul', 'list-group list-group-flush');
            alertes.forEach(x => liste.appendChild(ligne(x.budget, x.statut, opt.lien)));
            carte.appendChild(liste);
        }

        // Pied : rappel des règles
        if (budgets.length > 0) {
            carte.appendChild(noeud('div', 'card-footer bg-white small text-muted',
                'Attention à partir de ' + SEUIL_ATTENTION + ' % du budget · Dépassé au-delà de 100 %'));
        }

        zone.appendChild(carte);
    };
})();