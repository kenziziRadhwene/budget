package com.budget.service;

import com.budget.dto.request.TransactionRequest;
import com.budget.dto.response.TransactionResponse;
import com.budget.entity.Categorie;
import com.budget.entity.Transaction;
import com.budget.entity.User;
import com.budget.enums.ETypeCategorie;
import com.budget.repository.CategorieRepository;
import com.budget.repository.TransactionRepository;
import com.budget.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategorieRepository categorieRepository;
    private final UserRepository userRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              CategorieRepository categorieRepository,
                              UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.categorieRepository = categorieRepository;
        this.userRepository = userRepository;
    }

    // F05 + F08 : liste de MES transactions, avec filtres facultatifs
    public List<TransactionResponse> lister(String email, Integer categorieId, ETypeCategorie type,
                                            LocalDate dateDebut, LocalDate dateFin) {
        User user = getUser(email);
        return transactionRepository.findByUserIdOrderByDateTransactionDesc(user.getId()).stream()
                .filter(t -> categorieId == null || t.getCategorie().getId().equals(categorieId))
                .filter(t -> type == null || t.getCategorie().getType() == type)
                .filter(t -> dateDebut == null || !t.getDateTransaction().isBefore(dateDebut))
                .filter(t -> dateFin == null || !t.getDateTransaction().isAfter(dateFin))
                .map(this::toResponse)
                .toList();
    }

    // F04 : ajouter
    public TransactionResponse creer(String email, TransactionRequest req) {
        Transaction t = new Transaction();
        t.setUser(getUser(email));
        remplir(t, req);
        return toResponse(transactionRepository.save(t));
    }

    // F06 : modifier
    public TransactionResponse modifier(String email, Integer id, TransactionRequest req) {
        Transaction t = getTransactionDe(email, id);
        remplir(t, req);
        return toResponse(transactionRepository.save(t));
    }

    // F07 : supprimer
    public void supprimer(String email, Integer id) {
        transactionRepository.delete(getTransactionDe(email, id));
    }

    // ----- méthodes privées -----

    private void remplir(Transaction t, TransactionRequest req) {
        Categorie categorie = categorieRepository.findById(req.categorieId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Catégorie introuvable"));
        t.setCategorie(categorie);
        t.setMontant(req.montant());
        t.setDateTransaction(req.dateTransaction());
        t.setDescription(req.description());
    }

    // Confidentialité : une transaction n'est accessible que par son propriétaire
    private Transaction getTransactionDe(String email, Integer id) {
        User user = getUser(email);
        return transactionRepository.findById(id)
                .filter(t -> t.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction introuvable"));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private TransactionResponse toResponse(Transaction t) {
        return new TransactionResponse(
                t.getId(),
                t.getCategorie().getId(),
                t.getCategorie().getNom(),
                t.getCategorie().getType().name(),
                t.getMontant(),
                t.getDateTransaction(),
                t.getDescription());
    }
}
