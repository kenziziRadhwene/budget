package com.budget.service;

import com.budget.dto.request.CategorieRequest;
import com.budget.dto.response.AdminStatsResponse;
import com.budget.dto.response.UserResponse;
import com.budget.entity.Categorie;
import com.budget.entity.User;
import com.budget.enums.ERole;
import com.budget.repository.CategorieRepository;
import com.budget.repository.TransactionRepository;
import com.budget.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AdminService {

    private final CategorieRepository categorieRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    public AdminService(CategorieRepository categorieRepository,
                        UserRepository userRepository,
                        TransactionRepository transactionRepository) {
        this.categorieRepository = categorieRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    // ===== F17 : catégories =====

    public List<Categorie> listerCategories() {
        return categorieRepository.findAll(Sort.by("type", "nom"));
    }

    public Categorie creerCategorie(CategorieRequest req) {
        String nom = req.nom().trim();
        if (categorieRepository.existsByNom(nom)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette catégorie existe déjà");
        }
        Categorie c = new Categorie();
        c.setNom(nom);
        c.setType(req.type());
        return categorieRepository.save(c);
    }

    public Categorie modifierCategorie(Integer id, CategorieRequest req) {
        Categorie c = getCategorie(id);
        String nom = req.nom().trim();
        // Le type ne change pas : sinon d'anciennes transactions changeraient de sens
        if (c.getType() != req.type()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Le type d'une catégorie ne peut pas être modifié");
        }
        if (!nom.equals(c.getNom()) && categorieRepository.existsByNom(nom)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette catégorie existe déjà");
        }
        c.setNom(nom);
        return categorieRepository.save(c);
    }

    public void supprimerCategorie(Integer id) {
        Categorie c = getCategorie(id);
        try {
            categorieRepository.delete(c);
        } catch (DataIntegrityViolationException e) {
            // ON DELETE RESTRICT : on garde l'historique des transactions
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Suppression impossible : cette catégorie est utilisée par des transactions");
        }
    }

    // ===== F18 + F19 : utilisateurs =====

    public List<UserResponse> listerUtilisateurs() {
        return userRepository.findAll(Sort.by("id")).stream()
                .map(u -> new UserResponse(u.getId(), u.getNom(), u.getEmail(),
                        u.getRole().name(), u.getDateCreation()))
                .toList();
    }

    public void supprimerUtilisateur(Integer id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (u.getRole() == ERole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Impossible de supprimer un compte administrateur");
        }
        // Ses transactions, budgets et objectifs sont supprimés par la base (ON DELETE CASCADE)
        userRepository.delete(u);
    }

    // ===== F20 : statistiques de base =====

    public AdminStatsResponse stats() {
        long etudiants = userRepository.findAll().stream().filter(u -> u.getRole() == ERole.USER).count();
        return new AdminStatsResponse(etudiants, transactionRepository.count(), categorieRepository.count());
    }

    private Categorie getCategorie(Integer id) {
        return categorieRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Catégorie introuvable"));
    }
}