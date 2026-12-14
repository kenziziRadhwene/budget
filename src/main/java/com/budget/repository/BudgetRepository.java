package com.budget.repository;

import com.budget.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface BudgetRepository extends JpaRepository<Budget, Integer> {

    List<Budget> findByUserIdAndMois(Integer userId, String mois);

    // Un seul budget par utilisateur, catégorie et mois
    boolean existsByUserIdAndCategorieIdAndMois(Integer userId, Integer categorieId, String mois);

    // Alerte de dépassement -> [catégorie, montant_max, dépense]
    @Query(value = "SELECT c.nom, b.montant_max, SUM(t.montant) " +
            "FROM budgets b " +
            "JOIN categories c ON c.id = b.categorie_id " +
            "JOIN transactions t ON t.categorie_id = b.categorie_id AND t.user_id = b.user_id " +
            "  AND TO_CHAR(t.date_transaction, 'YYYY-MM') = b.mois " +
            "WHERE b.user_id = :userId AND b.mois = :mois " +
            "GROUP BY c.nom, b.montant_max " +
            "HAVING SUM(t.montant) > b.montant_max", nativeQuery = true)
    List<Object[]> depassements(@Param("userId") Integer userId, @Param("mois") String mois);

    // Dépenses du mois par catégorie -> [categorie_id, total]
    @Query(value = "SELECT t.categorie_id, SUM(t.montant) " +
            "FROM transactions t " +
            "WHERE t.user_id = :userId AND TO_CHAR(t.date_transaction, 'YYYY-MM') = :mois " +
            "GROUP BY t.categorie_id", nativeQuery = true)
    List<Object[]> depensesParCategorie(@Param("userId") Integer userId, @Param("mois") String mois);
}