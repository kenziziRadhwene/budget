-- BudgetEtudiant - PostgreSQL
-- Import : docker exec postgres-budget psql -U budget_user -d budget_db -f /schema.sql

DROP TABLE IF EXISTS objectifs, budgets, transactions, categories, users CASCADE;

CREATE TABLE users (
    id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom           VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe  VARCHAR(255) NOT NULL,
    role          VARCHAR(10)  NOT NULL DEFAULT 'USER' CHECK (role IN ('USER','ADMIN')),
    date_creation TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom  VARCHAR(80) NOT NULL UNIQUE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('REVENU','DEPENSE'))
);

CREATE TABLE transactions (
    id               INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    categorie_id     INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    montant          DECIMAL(10,2) NOT NULL CHECK (montant > 0),
    date_transaction DATE NOT NULL,
    description      VARCHAR(255)
);

CREATE TABLE budgets (
    id           INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    categorie_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    mois         CHAR(7) NOT NULL,  -- format 2026-12
    montant_max  DECIMAL(10,2) NOT NULL CHECK (montant_max > 0),
    UNIQUE (user_id, categorie_id, mois)
);

CREATE TABLE objectifs (
    id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    titre           VARCHAR(120) NOT NULL,
    montant_vise    DECIMAL(10,2) NOT NULL CHECK (montant_vise > 0),
    montant_epargne DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (montant_epargne >= 0)
);

CREATE INDEX idx_transactions_user_date ON transactions(user_id, date_transaction);

-- ===== Données de test =====
-- admin@budget.tn / Admin123    sami@budget.tn / User123
INSERT INTO users (nom, email, mot_de_passe, role) VALUES
('Administrateur', 'admin@budget.tn', '$2a$10$eyJEW6N/fwiYxqkCVwV7UeWYrr1GrEkX/cAumX3h1eTlCa5Uhg8gG', 'ADMIN'),
('Sami Ben Ali',   'sami@budget.tn',  '$2a$10$BYBIfdYLJJSFnQ12no4XJuc0ZJB.rdksLcwfMJGzNkDgQzENWg4VS', 'USER');

INSERT INTO categories (nom, type) VALUES
('Bourse', 'REVENU'),
('Salaire', 'REVENU'),
('Aide familiale', 'REVENU'),
('Alimentation', 'DEPENSE'),
('Transport', 'DEPENSE'),
('Loisirs', 'DEPENSE'),
('Logement', 'DEPENSE'),
('Études', 'DEPENSE'),
('Santé', 'DEPENSE');

INSERT INTO transactions (user_id, categorie_id, montant, date_transaction, description) VALUES
(2, 1, 400.00, '2026-11-01', 'Bourse novembre'),
(2, 3, 200.00, '2026-11-05', 'Aide des parents'),
(2, 4, 120.00, '2026-11-10', 'Courses du mois'),
(2, 5,  45.00, '2026-11-12', 'Abonnement bus'),
(2, 1, 400.00, '2026-12-01', 'Bourse décembre'),
(2, 4, 150.00, '2026-12-03', 'Courses et restaurant'),
(2, 6,  60.00, '2026-12-04', 'Cinéma et sorties'),
(2, 5,  40.00, '2026-12-05', 'Abonnement bus');

INSERT INTO budgets (user_id, categorie_id, mois, montant_max) VALUES
(2, 4, '2026-12', 140.00),  -- dépassé (150 / 140) : démo de l'alerte
(2, 5, '2026-12',  50.00),
(2, 6, '2026-12', 100.00);

INSERT INTO objectifs (user_id, titre, montant_vise, montant_epargne) VALUES
(2, 'Achat ordinateur', 1500.00, 300.00),
(2, 'Voyage de fin d''année', 800.00, 120.00);

-- ===== Requêtes utiles (à utiliser dans les repositories) =====
-- 1) Alerte de dépassement de budget
-- SELECT c.nom, b.montant_max, SUM(t.montant) AS depense
-- FROM budgets b
-- JOIN categories c ON c.id = b.categorie_id
-- JOIN transactions t ON t.categorie_id = b.categorie_id AND t.user_id = b.user_id
--      AND TO_CHAR(t.date_transaction, 'YYYY-MM') = b.mois
-- WHERE b.user_id = ? AND b.mois = ?
-- GROUP BY c.nom, b.montant_max
-- HAVING SUM(t.montant) > b.montant_max;

-- 2) Répartition des dépenses par catégorie (graphique 1)
-- SELECT c.nom, SUM(t.montant) AS total
-- FROM transactions t JOIN categories c ON c.id = t.categorie_id
-- WHERE t.user_id = ? AND c.type = 'DEPENSE'
-- GROUP BY c.nom;

-- 3) Évolution mensuelle des dépenses (graphique 2)
-- SELECT TO_CHAR(t.date_transaction, 'YYYY-MM') AS mois, SUM(t.montant) AS total
-- FROM transactions t JOIN categories c ON c.id = t.categorie_id
-- WHERE t.user_id = ? AND c.type = 'DEPENSE'
-- GROUP BY mois ORDER BY mois;
