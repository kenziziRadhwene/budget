package com.budget.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class AssistantService {

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model:gemini-3.8-flash}")
    private String model;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    public String repondre(String message) {
        try {
            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException("Cle API Gemini manquante dans application.properties");
            }

            String url = "https://generativelanguage.googleapis.com/v1beta/interactions";

            String prompt = """
                    Tu es un assistant specialise en gestion financiere personnelle.
                    Reponds en francais, clairement et simplement.
                    Donne des conseils pratiques.
                    Ne fabrique jamais de donnees financieres.

                    Question de l'utilisateur :
                    """ + message;

            var body = objectMapper.createObjectNode();
            body.put("model", model);
            body.put("input", prompt);
            body.put("store", false);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(60))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(
                            objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {
                throw new RuntimeException(
                        "Erreur Gemini HTTP " + response.statusCode()
                                + " : " + response.body()
                );
            }

            JsonNode json = objectMapper.readTree(response.body());

            for (JsonNode step : json.path("steps")) {
                if ("model_output".equals(step.path("type").asText())) {
                    for (JsonNode content : step.path("content")) {
                        if ("text".equals(content.path("type").asText())) {
                            return content.path("text").asText();
                        }
                    }
                }
            }

            throw new RuntimeException(
                    "Aucune reponse generee par Gemini. Reponse brute : " + response.body()
            );

        } catch (Exception e) {
            throw new RuntimeException(
                    "Impossible de contacter l'assistant IA : "
                            + e.getClass().getSimpleName() + " - " + e.getMessage(), e
            );
        }
    }
}