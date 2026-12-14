
package com.budget.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AssistantRequest(

        @NotBlank(message = "Le message ne peut pas être vide")
        @Size(max = 2000, message = "Le message ne doit pas dépasser 2000 caractères")
        String message

) {}
