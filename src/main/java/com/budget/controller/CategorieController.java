package com.budget.controller;

import com.budget.entity.Categorie;
import com.budget.repository.CategorieRepository;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Liste des catégories (lecture seule) pour les listes déroulantes
@RestController
@RequestMapping("/api/categories")
public class CategorieController {

    private final CategorieRepository categorieRepository;

    public CategorieController(CategorieRepository categorieRepository) {
        this.categorieRepository = categorieRepository;
    }

    @GetMapping
    public List<Categorie> lister() {
        return categorieRepository.findAll(Sort.by("type", "nom"));
    }
}
