package com.budget.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record EpargneRequest(
        @NotNull(message = "Le montant épargné est obligatoire")
        @PositiveOrZero(message = "Le montant épargné ne peut pas être négatif")
        BigDecimal montantEpargne
) {}