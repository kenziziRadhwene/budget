package com.budget.dto.response;

import java.time.LocalDateTime;

public record UserResponse(
        Integer id,
        String nom,
        String email,
        String role,
        LocalDateTime dateCreation
) {}