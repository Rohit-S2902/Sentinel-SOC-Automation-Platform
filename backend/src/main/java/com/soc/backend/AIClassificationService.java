package com.soc.backend;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import tools.jackson.databind.ObjectMapper;

@Service
public class AIClassificationService {

    private final String baseUrl;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public AIClassificationService(
            @Value("${ai.service.base-url:http://localhost:8000}") String baseUrl,
            ObjectMapper objectMapper) {

        this.baseUrl = baseUrl;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .build();
    }

    public AIClassificationResponse classify(
            String title,
            String description) {

        try {
            String incidentText
                    = (title == null ? "" : title.trim())
                    + " "
                    + (description == null ? "" : description.trim());

            String jsonBody = objectMapper.writeValueAsString(
                    java.util.Map.of("text", incidentText.trim())
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/predict"))
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            jsonBody, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {
                throw new IllegalStateException(
                        "AI service returned HTTP "
                        + response.statusCode()
                        + ": " + response.body()
                );
            }

            return objectMapper.readValue(
                    response.body(),
                    AIClassificationResponse.class
            );

        } catch (IOException | InterruptedException error) {
            if (error instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }

            throw new IllegalStateException(
                    "AI classification request failed: "
                    + error.getMessage(),
                    error
            );
        }
    }

    public record AIClassificationResponse(
            String predicted_category,
            double model_score_percent,
            boolean review_required,
            List<PredictionScore> top_predictions,
            String message
            ) {

    }

    public record PredictionScore(
            String category,
            double model_score_percent
            ) {

    }
}
