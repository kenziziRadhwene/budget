package com.budget.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;

@Entity
@Table(name = "objectifs")
@Getter @Setter
public class Objectif {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    private String titre;

    @Column(name = "montant_vise")
    private BigDecimal montantVise;

    @Column(name = "montant_epargne")
    private BigDecimal montantEpargne;
}
