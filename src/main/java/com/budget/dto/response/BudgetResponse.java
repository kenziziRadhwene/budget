package com.budget.dto.response;

import java.math.BigDecimal;

public record BudgetResponse(
        Integer id,
        Integer categorieId,
        String categorieNom,
        String mois,
        BigDecimal montantMax,
        BigDecimal depense
) {}