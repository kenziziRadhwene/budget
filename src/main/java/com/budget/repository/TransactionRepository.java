package com.budget.repository;

import com.budget.entity.Transaction;
import com.budget.enums.ETypeCategorie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {

    List<Transaction> findByUserIdOrderByDateTransactionDesc(Integer userId);

    // Total des revenus ou des dépenses d'un utilisateur
    @Query("SELECT COALESCE(SUM(t.montant), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.categorie.type = :type")
    BigDecimal totalParType(@Param("userId") Integer userId, @Param("type") ETypeCategorie type);

    // Graphique 1 : répartition des dépenses par catégorie -> [nom, total]
    @Query("SELECT t.categorie.nom, SUM(t.montant) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.categorie.type = com.budget.enums.ETypeCategorie.DEPENSE " +
           "GROUP BY t.categorie.nom")
    List<Object[]> repartitionDepenses(@Param("userId") Integer userId);

    // Graphique 2 : évolution mensuelle des dépenses -> [mois, total]
    @Query(value = "SELECT TO_CHAR(t.date_transaction, 'YYYY-MM') AS mois, SUM(t.montant) " +
                   "FROM transactions t JOIN categories c ON c.id = t.categorie_id " +
                   "WHERE t.user_id = :userId AND c.type = 'DEPENSE' " +
                   "GROUP BY mois ORDER BY mois", nativeQuery = true)
    List<Object[]> evolutionMensuelle(@Param("userId") Integer userId);
}
