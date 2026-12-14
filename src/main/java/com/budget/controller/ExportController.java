package com.budget.controller;

import com.budget.dto.response.TransactionResponse;
import com.budget.service.TransactionService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/export")
public class ExportController {

    private final TransactionService transactionService;

    public ExportController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // F15 : export de MES transactions (séparateur virgule, BOM UTF-8 pour les accents dans Excel)
    @GetMapping("/csv")
    public ResponseEntity<byte[]> exporter(Authentication auth) {
        List<TransactionResponse> liste = transactionService.lister(auth.getName(), null, null, null, null);

        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("Date,Catégorie,Type,Montant,Description\r\n");
        for (TransactionResponse t : liste) {
            sb.append(t.dateTransaction()).append(',')
                    .append(champ(t.categorieNom())).append(',')
                    .append("REVENU".equals(t.type()) ? "Revenu" : "Dépense").append(',')
                    .append(t.montant().toPlainString()).append(',')
                    .append(champ(t.description())).append("\r\n");
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"transactions.csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(sb.toString().getBytes(StandardCharsets.UTF_8));
    }

    // Met le texte entre guillemets et neutralise les formules Excel (= + - @)
    private String champ(String valeur) {
        if (valeur == null) return "";
        String v = valeur;
        if (v.startsWith("=") || v.startsWith("+") || v.startsWith("-") || v.startsWith("@")) {
            v = "'" + v;
        }
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }
}