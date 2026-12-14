package com.budget.controller;

import com.budget.dto.request.RegisterRequest;
import com.budget.entity.User;
import com.budget.enums.ERole;
import com.budget.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Le JavaScript récupère le jeton CSRF ici avant chaque POST / PUT / DELETE
    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken());
    }

    // F01 : inscription (rôle USER par défaut)
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Cet email est déjà utilisé"));
        }
        User user = new User();
        user.setNom(req.nom().trim());
        user.setEmail(email);
        user.setMotDePasse(passwordEncoder.encode(req.motDePasse()));
        user.setRole(ERole.USER);
        userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Compte créé"));
    }

    // Utilisateur connecté (pour afficher son nom et gérer l'accès côté page)
    @GetMapping("/me")
    public Map<String, String> me(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return Map.of("nom", user.getNom(), "email", user.getEmail(), "role", user.getRole().name());
    }
}
