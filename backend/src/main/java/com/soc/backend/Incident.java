package com.soc.backend;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "incidents")
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String sourceIp;
    private String severity;
    private String status;

    @Column(length = 2000)
    private String description;

    @Column(length = 5000)
    private String investigationNotes;

    // AI classification fields
    @Column(name = "ai_category")
    private String aiCategory;

    @Column(name = "ai_confidence")
    private Double aiConfidence;

    @Column(name = "ai_review_required")
    private Boolean aiReviewRequired;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_analyst_id")
    private User assignedAnalyst;

    private LocalDateTime createdAt;

    public Incident() {
    }

    public Incident(String title, String sourceIp,
            String severity, String status,
            String description) {
        this.title = title;
        this.sourceIp = sourceIp;
        this.severity = severity;
        this.status = status;
        this.description = description;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getSourceIp() {
        return sourceIp;
    }

    public String getSeverity() {
        return severity;
    }

    public String getStatus() {
        return status;
    }

    public String getDescription() {
        return description;
    }

    public String getInvestigationNotes() {
        return investigationNotes;
    }

    public String getAiCategory() {
        return aiCategory;
    }

    public Double getAiConfidence() {
        return aiConfidence;
    }

    public Boolean getAiReviewRequired() {
        return aiReviewRequired;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setSourceIp(String sourceIp) {
        this.sourceIp = sourceIp;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setInvestigationNotes(String investigationNotes) {
        this.investigationNotes = investigationNotes;
    }

    public void setAiCategory(String aiCategory) {
        this.aiCategory = aiCategory;
    }

    public void setAiConfidence(Double aiConfidence) {
        this.aiConfidence = aiConfidence;
    }

    public void setAiReviewRequired(Boolean aiReviewRequired) {
        this.aiReviewRequired = aiReviewRequired;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public User getAssignedAnalyst() {
        return assignedAnalyst;
    }

    public void setAssignedAnalyst(User assignedAnalyst) {
        this.assignedAnalyst = assignedAnalyst;
    }
}
