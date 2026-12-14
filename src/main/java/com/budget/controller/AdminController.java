package com.budget.controller;

import com.budget.dto.request.CategorieRequest;
import com.budget.dto.response.AdminStatsResponse;
import com.budget.dto.response.UserResponse;
import com.budget.entity.Categorie;
import com.budget.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Réservé au rôle ADMIN : voir SecurityConfig (/api/admin/**)
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/categories")
    public List<Categorie> listerCategories() {
        return adminService.listerCategories();
    }

    @PostMapping("/categories")
    public ResponseEntity<Categorie> creerCategorie(@Valid @RequestBody CategorieRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.creerCategorie(req));
    }

    @PutMapping("/categories/{id}")
    public Categorie modifierCategorie(@PathVariable Integer id, @Valid @RequestBody CategorieRequest req) {
        return adminService.modifierCategorie(id, req);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> supprimerCategorie(@PathVariable Integer id) {
        adminService.supprimerCategorie(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users")
    public List<UserResponse> listerUtilisateurs() {
        return adminService.listerUtilisateurs();
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> supprimerUtilisateur(@PathVariable Integer id) {
        adminService.supprimerUtilisateur(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return adminService.stats();
    }
}