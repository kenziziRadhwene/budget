package com.budget.repository;

import com.budget.entity.Categorie;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategorieRepository extends JpaRepository<Categorie, Integer> {
    boolean existsByNom(String nom);
}
