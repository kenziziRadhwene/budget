package com.budget.dto.request;

import com.budget.enums.ETypeCategorie;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CategorieRequest(
        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 80, message = "Le nom est trop long (80 caractères maximum)")
        String nom,

        @NotNull(message = "Le type est obligatoire")
        ETypeCategorie type
) {}