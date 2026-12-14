package com.budget.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        BigDecimal totalRevenus,
        BigDecimal totalDepenses,
        BigDecimal solde,
        List<Point> repartition,   // dépenses par catégorie (graphique 1)
        List<Point> evolution      // dépenses par mois (graphique 2)
) {
    public record Point(String label, BigDecimal total) {}
}