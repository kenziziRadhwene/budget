package com.budget.service;

import com.budget.dto.request.EpargneRequest;
import com.budget.dto.request.ObjectifRequest;
import com.budget.dto.response.ObjectifResponse;
import com.budget.entity.Objectif;
import com.budget.entity.User;
import com.budget.repository.ObjectifRepository;
import com.budget.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
public class ObjectifService {

    private final ObjectifRepository objectifRepository;
    private final UserRepository userRepository;

    public ObjectifService(ObjectifRepository objectifRepository, UserRepository userRepository) {
        this.objectifRepository = objectifRepository;
        this.userRepository = userRepository;
    }

    public List<ObjectifResponse> lister(String email) {
        User user = getUser(email);
        return objectifRepository.findByUserId(user.getId()).stream()
                .sorted(Comparator.comparing(Objectif::getId))
                .map(this::toResponse)
                .toList();
    }

    // F11 : créer (la somme épargnée commence à 0)
    public ObjectifResponse creer(String email, ObjectifRequest req) {
        Objectif o = new Objectif();
        o.setUser(getUser(email));
        o.setTitre(req.titre().trim());
        o.setMontantVise(req.montantVise());
        o.setMontantEpargne(BigDecimal.ZERO);
        return toResponse(objectifRepository.save(o));
    }

    // F11 : modifier le titre et le montant visé
    public ObjectifResponse modifier(String email, Integer id, ObjectifRequest req) {
        Objectif o = getObjectifDe(email, id);
        o.setTitre(req.titre().trim());
        o.setMontantVise(req.montantVise());
        return toResponse(objectifRepository.save(o));
    }

    // F12 : mettre à jour la somme déjà épargnée
    public ObjectifResponse mettreAJourEpargne(String email, Integer id, EpargneRequest req) {
        Objectif o = getObjectifDe(email, id);
        o.setMontantEpargne(req.montantEpargne());
        return toResponse(objectifRepository.save(o));
    }

    // F11 : supprimer
    public void supprimer(String email, Integer id) {
        objectifRepository.delete(getObjectifDe(email, id));
    }

    // ----- méthodes privées -----

    // Confidentialité : un objectif n'est accessible que par son propriétaire
    private Objectif getObjectifDe(String email, Integer id) {
        User user = getUser(email);
        return objectifRepository.findById(id)
                .filter(o -> o.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Objectif introuvable"));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private ObjectifResponse toResponse(Objectif o) {
        return new ObjectifResponse(o.getId(), o.getTitre(), o.getMontantVise(), o.getMontantEpargne());
    }
}