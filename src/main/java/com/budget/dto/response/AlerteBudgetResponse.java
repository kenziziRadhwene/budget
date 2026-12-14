package com.budget.dto.response;

import java.math.BigDecimal;

public record AlerteBudgetResponse(
        String categorieNom,
        BigDecimal montantMax,
        BigDecimal depense,
        BigDecimal depassement
) {}