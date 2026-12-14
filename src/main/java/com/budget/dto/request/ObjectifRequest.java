package com.budget.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ObjectifRequest(
        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 120, message = "Le titre est trop long (120 caractères maximum)")
        String titre,

        @NotNull(message = "Le montant visé est obligatoire")
        @Positive(message = "Le montant visé doit être supérieur à 0")
        BigDecimal montantVise
) {}