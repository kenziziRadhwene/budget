package com.budget.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionResponse(
        Integer id,
        Integer categorieId,
        String categorieNom,
        String type,
        BigDecimal montant,
        LocalDate dateTransaction,
        String description
) {}
