package com.budget.controller;

import com.budget.dto.request.EpargneRequest;
import com.budget.dto.request.ObjectifRequest;
import com.budget.dto.response.ObjectifResponse;
import com.budget.service.ObjectifService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/objectifs")
public class ObjectifController {

    private final ObjectifService objectifService;

    public ObjectifController(ObjectifService objectifService) {
        this.objectifService = objectifService;
    }

    @GetMapping
    public List<ObjectifResponse> lister(Authentication auth) {
        return objectifService.lister(auth.getName());
    }

    @PostMapping
    public ResponseEntity<ObjectifResponse> creer(Authentication auth, @Valid @RequestBody ObjectifRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(objectifService.creer(auth.getName(), req));
    }

    @PutMapping("/{id}")
    public ObjectifResponse modifier(Authentication auth, @PathVariable Integer id,
                                     @Valid @RequestBody ObjectifRequest req) {
        return objectifService.modifier(auth.getName(), id, req);
    }

    @PutMapping("/{id}/epargne")
    public ObjectifResponse mettreAJourEpargne(Authentication auth, @PathVariable Integer id,
                                               @Valid @RequestBody EpargneRequest req) {
        return objectifService.mettreAJourEpargne(auth.getName(), id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(Authentication auth, @PathVariable Integer id) {
        objectifService.supprimer(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}