package com.budget.dto.response;

public record AdminStatsResponse(
        long nbEtudiants,
        long nbTransactions,
        long nbCategories
) {}