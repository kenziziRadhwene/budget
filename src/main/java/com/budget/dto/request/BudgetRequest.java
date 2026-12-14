package com.budget.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record BudgetRequest(
        @NotNull(message = "La catégorie est obligatoire")
        Integer categorieId,

        @NotBlank(message = "Le mois est obligatoire")
        @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "Format du mois invalide (AAAA-MM)")
        String mois,

        @NotNull(message = "Le montant maximum est obligatoire")
        @Positive(message = "Le montant maximum doit être supérieur à 0")
        BigDecimal montantMax
) {}