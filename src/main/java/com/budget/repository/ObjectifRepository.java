package com.budget.repository;

import com.budget.entity.Objectif;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ObjectifRepository extends JpaRepository<Objectif, Integer> {
    List<Objectif> findByUserId(Integer userId);
}
