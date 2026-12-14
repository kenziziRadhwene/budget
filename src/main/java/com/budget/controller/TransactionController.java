package com.budget.controller;

import com.budget.dto.request.TransactionRequest;
import com.budget.dto.response.TransactionResponse;
import com.budget.enums.ETypeCategorie;
import com.budget.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    public List<TransactionResponse> lister(
            Authentication auth,
            @RequestParam(required = false) Integer categorieId,
            @RequestParam(required = false) ETypeCategorie type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin) {
        return transactionService.lister(auth.getName(), categorieId, type, dateDebut, dateFin);
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> creer(Authentication auth,
                                                     @Valid @RequestBody TransactionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.creer(auth.getName(), req));
    }

    @PutMapping("/{id}")
    public TransactionResponse modifier(Authentication auth, @PathVariable Integer id,
                                        @Valid @RequestBody TransactionRequest req) {
        return transactionService.modifier(auth.getName(), id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(Authentication auth, @PathVariable Integer id) {
        transactionService.supprimer(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
