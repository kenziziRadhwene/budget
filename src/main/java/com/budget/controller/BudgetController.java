package com.budget.controller;

import com.budget.dto.request.BudgetRequest;
import com.budget.dto.response.AlerteBudgetResponse;
import com.budget.dto.response.BudgetResponse;
import com.budget.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    // ?mois=2026-12 (mois courant si absent)
    @GetMapping
    public List<BudgetResponse> lister(Authentication auth, @RequestParam(required = false) String mois) {
        return budgetService.lister(auth.getName(), mois);
    }

    @GetMapping("/alertes")
    public List<AlerteBudgetResponse> alertes(Authentication auth, @RequestParam(required = false) String mois) {
        return budgetService.alertes(auth.getName(), mois);
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> creer(Authentication auth, @Valid @RequestBody BudgetRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(budgetService.creer(auth.getName(), req));
    }

    @PutMapping("/{id}")
    public BudgetResponse modifier(Authentication auth, @PathVariable Integer id,
                                   @Valid @RequestBody BudgetRequest req) {
        return budgetService.modifier(auth.getName(), id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(Authentication auth, @PathVariable Integer id) {
        budgetService.supprimer(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}