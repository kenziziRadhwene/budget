package com.budget.dto.response;

import java.math.BigDecimal;

public record ObjectifResponse(
        Integer id,
        String titre,
        BigDecimal montantVise,
        BigDecimal montantEpargne
) {}