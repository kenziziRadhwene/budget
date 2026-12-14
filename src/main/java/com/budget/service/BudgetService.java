package com.budget.service;

import com.budget.dto.request.BudgetRequest;
import com.budget.dto.response.AlerteBudgetResponse;
import com.budget.dto.response.BudgetResponse;
import com.budget.entity.Budget;
import com.budget.entity.Categorie;
import com.budget.entity.User;
import com.budget.enums.ETypeCategorie;
import com.budget.repository.BudgetRepository;
import com.budget.repository.CategorieRepository;
import com.budget.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategorieRepository categorieRepository;
    private final UserRepository userRepository;

    public BudgetService(BudgetRepository budgetRepository,
                         CategorieRepository categorieRepository,
                         UserRepository userRepository) {
        this.budgetRepository = budgetRepository;
        this.categorieRepository = categorieRepository;
        this.userRepository = userRepository;
    }

    // F09 : mes budgets du mois, avec la dépense déjà réalisée
    public List<BudgetResponse> lister(String email, String mois) {
        User user = getUser(email);
        String m = moisOuCourant(mois);
        Map<Integer, BigDecimal> depenses = new HashMap<>();
        for (Object[] row : budgetRepository.depensesParCategorie(user.getId(), m)) {
            depenses.put(((Number) row[0]).intValue(), new BigDecimal(row[1].toString()));
        }
        return budgetRepository.findByUserIdAndMois(user.getId(), m).stream()
                .sorted(Comparator.comparing(b -> b.getCategorie().getNom()))
                .map(b -> toResponse(b, depenses.getOrDefault(b.getCategorie().getId(), BigDecimal.ZERO)))
                .toList();
    }

    // F10 : catégories dont le budget du mois est dépassé
    public List<AlerteBudgetResponse> alertes(String email, String mois) {
        User user = getUser(email);
        return budgetRepository.depassements(user.getId(), moisOuCourant(mois)).stream()
                .map(row -> {
                    BigDecimal max = new BigDecimal(row[1].toString());
                    BigDecimal depense = new BigDecimal(row[2].toString());
                    return new AlerteBudgetResponse((String) row[0], max, depense, depense.subtract(max));
                })
                .toList();
    }

    public BudgetResponse creer(String email, BudgetRequest req) {
        User user = getUser(email);
        Categorie categorie = getCategorieDepense(req.categorieId());
        if (budgetRepository.existsByUserIdAndCategorieIdAndMois(user.getId(), categorie.getId(), req.mois())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Un budget existe déjà pour cette catégorie et ce mois");
        }
        Budget b = new Budget();
        b.setUser(user);
        b.setCategorie(categorie);
        b.setMois(req.mois());
        b.setMontantMax(req.montantMax());
        return toResponse(budgetRepository.save(b), BigDecimal.ZERO);
    }

    public BudgetResponse modifier(String email, Integer id, BudgetRequest req) {
        User user = getUser(email);
        Budget b = getBudgetDe(user, id);
        Categorie categorie = getCategorieDepense(req.categorieId());
        boolean cleChangee = !b.getCategorie().getId().equals(categorie.getId())
                || !b.getMois().equals(req.mois());
        if (cleChangee && budgetRepository.existsByUserIdAndCategorieIdAndMois(
                user.getId(), categorie.getId(), req.mois())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Un budget existe déjà pour cette catégorie et ce mois");
        }
        b.setCategorie(categorie);
        b.setMois(req.mois());
        b.setMontantMax(req.montantMax());
        return toResponse(budgetRepository.save(b), BigDecimal.ZERO);
    }

    public void supprimer(String email, Integer id) {
        budgetRepository.delete(getBudgetDe(getUser(email), id));
    }

    // ----- méthodes privées -----

    // Un budget ne concerne qu'une catégorie de dépense
    private Categorie getCategorieDepense(Integer id) {
        Categorie c = categorieRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Catégorie introuvable"));
        if (c.getType() != ETypeCategorie.DEPENSE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Un budget concerne uniquement une catégorie de dépense");
        }
        return c;
    }

    // Confidentialité : un budget n'est accessible que par son propriétaire
    private Budget getBudgetDe(User user, Integer id) {
        return budgetRepository.findById(id)
                .filter(b -> b.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget introuvable"));
    }

    private String moisOuCourant(String mois) {
        if (mois == null || mois.isBlank()) {
            return YearMonth.now().toString();
        }
        if (!mois.matches("^\\d{4}-(0[1-9]|1[0-2])$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Format du mois invalide (AAAA-MM)");
        }
        return mois;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private BudgetResponse toResponse(Budget b, BigDecimal depense) {
        return new BudgetResponse(b.getId(), b.getCategorie().getId(), b.getCategorie().getNom(),
                b.getMois(), b.getMontantMax(), depense);
    }
}