package com.budget.entity;

import com.budget.enums.ERole;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String nom;
    private String email;

    @Column(name = "mot_de_passe")
    private String motDePasse;

    @Enumerated(EnumType.STRING)
    private ERole role = ERole.USER;

    @Column(name = "date_creation", insertable = false, updatable = false)
    private LocalDateTime dateCreation;
}
