// ===== Mise en page commune : barre du haut, menu latéral, fil d'Ariane =====
(function () {
    // titreModif : titre en mode modification (URL avec ?id=) ; parent : étape intermédiaire du fil d'Ariane ;
    // menu : entrée du menu à mettre en surbrillance quand la page n'y figure pas directement
    const PAGES = {
        '/dashboard.html':        { titre: 'Tableau de bord',     groupe: null },
        '/transactions.html':     { titre: 'Transactions',        groupe: 'Gestion financière' },
        '/budgets.html':          { titre: 'Budgets',             groupe: 'Gestion financière' },
        '/budget-form.html':      { titre: 'Nouveau budget', titreModif: 'Modifier le budget',
            groupe: 'Gestion financière', parent: { titre: 'Budgets', href: '/budgets.html' },
            menu: '/budgets.html' },
        '/objectifs.html':        { titre: "Objectifs d'épargne", groupe: 'Gestion financière' },
        '/admin/users.html':      { titre: 'Utilisateurs',        groupe: 'Administration' },
        '/admin/categories.html': { titre: 'Catégories',          groupe: 'Administration' },
        '/admin/categorie-form.html': { titre: 'Nouvelle catégorie', titreModif: 'Modifier la catégorie',
            groupe: 'Administration', parent: { titre: 'Catégories', href: '/admin/categories.html' },
            menu: '/admin/categories.html' }
    };

    const MENUS = {
        USER: [
            { section: 'Général', items: [
                    { label: 'Tableau de bord', href: '/dashboard.html', icon: 'bi-speedometer2' }
                ] },
            { section: 'Gestion financière', items: [
                    { label: 'Transactions',        href: '/transactions.html', icon: 'bi-arrow-left-right' },
                    { label: 'Budgets',             href: '/budgets.html',      icon: 'bi-wallet2' },
                    { label: "Objectifs d'épargne", href: '/objectifs.html',    icon: 'bi-piggy-bank' }
                ] },
            { section: 'Données', items: [
                    { label: 'Exporter en CSV', href: '/api/export/csv', icon: 'bi-file-earmark-spreadsheet' }
                ] }
        ],
        ADMIN: [
            { section: 'Administration', items: [
                    { label: 'Utilisateurs', href: '/admin/users.html',      icon: 'bi-people' },
                    { label: 'Catégories',   href: '/admin/categories.html', icon: 'bi-tags' }
                ] }
        ]
    };

    const ROLES = { USER: 'Étudiant', ADMIN: 'Administrateur' };
    const ACCUEIL = { USER: '/dashboard.html', ADMIN: '/admin/users.html' };

    // Mémorisation de l'état du menu sur ordinateur (préférence propre au navigateur)
    const CLE_MENU = 'menuReduit';
    const estOrdinateur = () => window.matchMedia('(min-width: 992px)').matches;

    function lireEtat() {
        try { return localStorage.getItem(CLE_MENU) === '1'; } catch (e) { return false; }
    }
    function ecrireEtat(reduit) {
        try { localStorage.setItem(CLE_MENU, reduit ? '1' : '0'); } catch (e) { /* stockage indisponible */ }
    }

    function el(tag, classe, texte) {
        const e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texte !== undefined) e.textContent = texte;
        return e;
    }

    // Icônes Bootstrap
    const icones = document.createElement('link');
    icones.rel = 'stylesheet';
    icones.href = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css';
    document.head.appendChild(icones);

    // État initial du menu (avant l'affichage, pour éviter un clignotement)
    if (lireEtat()) document.body.classList.add('menu-reduit');

    // --- 1. Structure (synchrone : les scripts de la page trouvent leurs éléments au même endroit) ---
    const contenu = el('main', 'app-content');
    Array.from(document.body.childNodes).forEach(n => {
        if (n.nodeType === 1 && n.tagName === 'SCRIPT') return;
        contenu.appendChild(n);
    });

    // Menu latéral
    const aside = el('aside', 'app-sidebar');
    aside.id = 'app-sidebar';
    const brand = el('a', 'app-brand');
    brand.href = '/dashboard.html';
    brand.title = 'BudgetEtudiant';
    brand.innerHTML = '<i class="bi bi-cash-coin"></i><span class="app-brand-text">BudgetEtudiant</span>';
    const menu = el('nav', 'app-menu');
    menu.setAttribute('aria-label', 'Menu principal');
    aside.append(brand, menu);

    const backdrop = el('div', 'app-backdrop');

    // Barre du haut : bouton hamburger + icône utilisateur
    const topbar = el('header', 'app-topbar');
    const toggle = el('button', 'btn btn-light app-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Ouvrir ou fermer le menu');
    toggle.setAttribute('aria-controls', 'app-sidebar');
    toggle.innerHTML = '<i class="bi bi-list fs-4"></i>';

    const utilisateur = el('div', 'dropdown app-user');
    utilisateur.innerHTML =
        '<button class="btn btn-light rounded-circle app-user-btn" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Compte utilisateur">' +
        '<i class="bi bi-person-circle fs-4"></i></button>' +
        '<div class="dropdown-menu dropdown-menu-end shadow app-user-menu">' +
        '<div class="px-3 py-2">' +
        '<div class="fw-bold" id="userNom">Chargement...</div>' +
        '<div class="text-muted small" id="userEmail"></div>' +
        '<span class="badge mt-1 d-none" id="userRole"></span>' +
        '</div>' +
        '<div class="dropdown-divider"></div>' +
        '<button type="button" class="dropdown-item text-danger" id="btnLogout">' +
        '<i class="bi bi-box-arrow-right me-2"></i>Se déconnecter</button>' +
        '</div>';
    topbar.append(toggle, utilisateur);

    // Zone principale : fil d'Ariane + contenu de la page
    const principal = el('div', 'app-main');
    const fil = el('nav', 'app-breadcrumb');
    fil.setAttribute('aria-label', "Fil d'Ariane");
    principal.append(fil, contenu);

    document.body.prepend(aside, backdrop, topbar, principal);

    // --- Bouton hamburger : réduit le menu en icônes (ordinateur) ou ouvre le panneau (mobile) ---
    function ouvrirMobile(etat) {
        aside.classList.toggle('open', etat);
        backdrop.classList.toggle('show', etat);
    }

    function majAria() {
        const visible = estOrdinateur()
            ? !document.body.classList.contains('menu-reduit')
            : aside.classList.contains('open');
        toggle.setAttribute('aria-expanded', String(visible));
    }

    toggle.addEventListener('click', () => {
        if (estOrdinateur()) {
            const reduit = document.body.classList.toggle('menu-reduit');
            ecrireEtat(reduit);
        } else {
            ouvrirMobile(!aside.classList.contains('open'));
        }
        majAria();
    });

    backdrop.addEventListener('click', () => { ouvrirMobile(false); majAria(); });

    window.addEventListener('resize', () => {
        if (estOrdinateur()) ouvrirMobile(false); // le panneau mobile n'existe pas sur ordinateur
        majAria();
    });

    majAria();

    document.getElementById('btnLogout').addEventListener('click', () => logout());

    // --- 2. Données dépendant de l'utilisateur connecté ---
    function remplirMenu(role) {
        // Sur une page de formulaire, on met en surbrillance l'entrée de la liste correspondante
        const actif = (PAGES[window.location.pathname] || {}).menu || window.location.pathname;
        menu.innerHTML = '';
        (MENUS[role] || MENUS.USER).forEach(groupe => {
            menu.appendChild(el('div', 'app-menu-section', groupe.section));
            groupe.items.forEach(item => {
                const a = el('a');
                a.href = item.href;
                a.title = item.label;                       // info-bulle quand seule l'icône est visible
                a.setAttribute('aria-label', item.label);   // lecteurs d'écran
                if (actif === item.href) {
                    a.className = 'active';
                    a.setAttribute('aria-current', 'page');
                }
                a.appendChild(el('i', 'bi ' + item.icon));
                a.appendChild(el('span', '', item.label));
                menu.appendChild(a);
            });
        });
    }

    // Pastille d'alertes sur « Budgets » : nombre de budgets en « Attention » ou « Dépassé » ce mois-ci
    // (fonction exposée : la page Budgets la rappelle après chaque modification)
    window.majBadgeBudgets = function (budgets) {
        const lien = menu.querySelector('a[href="/budgets.html"]');
        if (!lien) return;
        const ancien = lien.querySelector('.app-menu-badge');
        if (ancien) ancien.remove();

        const alertes = budgets.map(statutBudget).filter(s => s.code !== 'OK');
        if (alertes.length === 0) return;

        const depasse = alertes.some(s => s.code === 'DEPASSE');
        const badge = el('span',
            'badge rounded-pill app-menu-badge ' + (depasse ? 'bg-danger' : 'bg-warning text-dark'),
            String(alertes.length));
        badge.title = alertes.length + (alertes.length > 1 ? ' alertes budgétaires' : ' alerte budgétaire');
        lien.appendChild(badge);
    };

    function remplirFilAriane(role) {
        const page = PAGES[window.location.pathname] || { titre: document.title.split(' - ')[0], groupe: null };
        const edition = new URLSearchParams(window.location.search).has('id');
        const titre = (edition && page.titreModif) ? page.titreModif : page.titre;
        const ol = el('ol', 'breadcrumb mb-0');

        const accueil = el('li', 'breadcrumb-item');
        const lien = el('a', '', 'Accueil');
        lien.href = ACCUEIL[role] || '/dashboard.html';
        accueil.appendChild(lien);
        ol.appendChild(accueil);

        if (page.groupe) ol.appendChild(el('li', 'breadcrumb-item', page.groupe));

        if (page.parent) {
            const li = el('li', 'breadcrumb-item');
            const a = el('a', '', page.parent.titre);
            a.href = page.parent.href;
            li.appendChild(a);
            ol.appendChild(li);
        }

        const courant = el('li', 'breadcrumb-item active', titre);
        courant.setAttribute('aria-current', 'page');
        ol.appendChild(courant);

        fil.innerHTML = '';
        fil.appendChild(ol);
    }

    function remplirUtilisateur(me) {
        document.getElementById('userNom').textContent = me.nom;
        document.getElementById('userEmail').textContent = me.email;
        const badge = document.getElementById('userRole');
        badge.textContent = ROLES[me.role] || me.role;
        badge.className = 'badge mt-1 ' + (me.role === 'ADMIN' ? 'bg-dark' : 'bg-primary');
    }

    fetch('/api/auth/me')
        .then(res => {
            if (res.status === 401) { window.location.href = '/login.html'; return null; }
            return res.ok ? res.json() : null;
        })
        .then(me => {
            if (!me) return;
            brand.href = ACCUEIL[me.role] || '/dashboard.html';
            remplirUtilisateur(me);
            remplirMenu(me.role);
            remplirFilAriane(me.role);

            if (me.role === 'USER') {
                fetch('/api/budgets?mois=' + moisCourant())
                    .then(r => r.ok ? r.json() : [])
                    .then(budgets => window.majBadgeBudgets(budgets));
            }
        });
})();