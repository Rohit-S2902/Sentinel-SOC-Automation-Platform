package com.soc.backend;

import java.time.LocalDateTime;

public class IncidentActivityResponse {

    private final Long id;
    private final String action;
    private final String details;
    private final String previousValue;
    private final String newValue;
    private final String performedBy;
    private final String performedByEmail;
    private final LocalDateTime createdAt;

    public IncidentActivityResponse(
            Long id,
            String action,
            String details,
            String previousValue,
            String newValue,
            String performedBy,
            String performedByEmail,
            LocalDateTime createdAt) {

        this.id = id;
        this.action = action;
        this.details = details;
        this.previousValue = previousValue;
        this.newValue = newValue;
        this.performedBy = performedBy;
        this.performedByEmail = performedByEmail;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getAction() {
        return action;
    }

    public String getDetails() {
        return details;
    }

    public String getPreviousValue() {
        return previousValue;
    }

    public String getNewValue() {
        return newValue;
    }

    public String getPerformedBy() {
        return performedBy;
    }

    public String getPerformedByEmail() {
        return performedByEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
