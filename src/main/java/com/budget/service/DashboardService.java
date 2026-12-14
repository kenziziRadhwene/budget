package com.budget.service;

import com.budget.dto.response.DashboardResponse;
import com.budget.dto.response.DashboardResponse.Point;
import com.budget.entity.Transaction;
import com.budget.entity.User;
import com.budget.enums.ETypeCategorie;
import com.budget.repository.TransactionRepository;
import com.budget.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DashboardService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public DashboardService(TransactionRepository transactionRepository, UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    public DashboardResponse getDashboard(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        // F13 : totaux (le solde est calculé, jamais stocké)
        List<Transaction> transactions =
                transactionRepository.findByUserIdOrderByDateTransactionDesc(user.getId());
        BigDecimal revenus = total(transactions, ETypeCategorie.REVENU);
        BigDecimal depenses = total(transactions, ETypeCategorie.DEPENSE);

        // F14 : données des deux graphiques
        List<Point> repartition = transactionRepository.repartitionDepenses(user.getId()).stream()
                .map(row -> new Point((String) row[0], new BigDecimal(row[1].toString())))
                .toList();
        List<Point> evolution = transactionRepository.evolutionMensuelle(user.getId()).stream()
                .map(row -> new Point((String) row[0], new BigDecimal(row[1].toString())))
                .toList();

        return new DashboardResponse(revenus, depenses, revenus.subtract(depenses), repartition, evolution);
    }

    private BigDecimal total(List<Transaction> transactions, ETypeCategorie type) {
        return transactions.stream()
                .filter(t -> t.getCategorie().getType() == type)
                .map(Transaction::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}