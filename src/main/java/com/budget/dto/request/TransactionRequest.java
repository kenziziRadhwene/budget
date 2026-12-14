package com.budget.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequest(
        @NotNull(message = "La catégorie est obligatoire")
        Integer categorieId,

        @NotNull(message = "Le montant est obligatoire")
        @Positive(message = "Le montant doit être supérieur à 0")
        BigDecimal montant,

        @NotNull(message = "La date est obligatoire")
        LocalDate dateTransaction,

        @Size(max = 255, message = "La description est trop longue (255 caractères maximum)")
        String description
) {}
