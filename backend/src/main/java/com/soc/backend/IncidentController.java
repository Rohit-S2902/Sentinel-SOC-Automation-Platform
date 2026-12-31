package com.soc.backend;

import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = "http://localhost:5173")
public class IncidentController {

    private final IncidentRepository incidentRepository;
    private final IncidentAssignmentService assignmentService;
    private final IncidentActivityService activityService;
    private final AIClassificationService aiClassificationService;
    private final ResponseRecommendationService responseRecommendationService;
    private final ThreatIntelligenceService threatIntelligenceService;
    private final ThreatIntelligenceRepository threatIntelligenceRepository;

    public IncidentController(
            IncidentRepository incidentRepository,
            IncidentAssignmentService assignmentService,
            IncidentActivityService activityService,
            AIClassificationService aiClassificationService,
            ResponseRecommendationService responseRecommendationService,
            ThreatIntelligenceService threatIntelligenceService,
            ThreatIntelligenceRepository threatIntelligenceRepository) {

        this.incidentRepository = incidentRepository;
        this.assignmentService = assignmentService;
        this.activityService = activityService;
        this.aiClassificationService = aiClassificationService;
        this.responseRecommendationService = responseRecommendationService;
        this.threatIntelligenceService = threatIntelligenceService;
        this.threatIntelligenceRepository = threatIntelligenceRepository;
    }

    // Get all incidents
    @GetMapping
    public List<Incident> getIncidents() {
        return incidentRepository.findAll();
    }

    // Get available analysts
    @GetMapping("/analysts")
    public List<User> getAnalysts() {
        return assignmentService.getAnalysts();
    }

    // Get incident by ID
    @GetMapping("/{id}")
    public Incident getIncidentById(@PathVariable Long id) {

        return incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Incident not found"
                ));
    }

    // Perform threat intelligence lookup
    @PostMapping("/{id}/threat-intelligence")
    public ThreatIntelligenceResponse lookupThreatIntelligence(
            @PathVariable Long id) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        ThreatIntelligenceResult result
                = threatIntelligenceService.lookupIncident(id);

        activityService.logActivity(
                incident,
                "THREAT_INTELLIGENCE_LOOKUP",
                "Threat intelligence lookup completed: "
                + result.getLookupStatus(),
                null,
                result.getLookupStatus()
        );

        return new ThreatIntelligenceResponse(
                result.getId(),
                id,
                result.getIpAddress(),
                result.getLookupStatus(),
                result.getFeedStatus(),
                result.getCountry(),
                result.getAsName(),
                result.getMalware(),
                result.getFirstSeen(),
                result.getLastOnline(),
                result.getSource(),
                result.getCheckedAt(),
                result.getDetails()
        );
    }

    // Get threat intelligence lookup history
    @GetMapping("/{id}/threat-intelligence")
    public List<ThreatIntelligenceResponse> getThreatIntelligenceHistory(
            @PathVariable Long id) {

        incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        return threatIntelligenceRepository
                .findByIncidentIdOrderByCheckedAtDesc(id)
                .stream()
                .map(result -> new ThreatIntelligenceResponse(
                        result.getId(),
                        id,
                        result.getIpAddress(),
                        result.getLookupStatus(),
                        result.getFeedStatus(),
                        result.getCountry(),
                        result.getAsName(),
                        result.getMalware(),
                        result.getFirstSeen(),
                        result.getLastOnline(),
                        result.getSource(),
                        result.getCheckedAt(),
                        result.getDetails()
                ))
                .toList();
    }

    public record ThreatIntelligenceResponse(
            Long id,
            Long incidentId,
            String ipAddress,
            String lookupStatus,
            String feedStatus,
            String country,
            String asName,
            String malware,
            java.time.LocalDateTime firstSeen,
            java.time.LocalDateTime lastOnline,
            String source,
            java.time.LocalDateTime checkedAt,
            String details
            ) {

    }

    // Generate response recommendations
    @GetMapping("/{id}/recommendations")
    public ResponseRecommendationService.RecommendationResponse
            getRecommendations(@PathVariable Long id) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        return responseRecommendationService.recommend(incident);
    }

    // AI classification integration test
    @PostMapping("/classify-preview")
    public AIClassificationService.AIClassificationResponse
            testAIClassification(
                    @RequestBody Map<String, String> request) {

        String title = request.get("title");
        String description = request.get("description");

        if (title == null || title.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incident title is required"
            );
        }

        return aiClassificationService.classify(
                title.trim(),
                description == null ? "" : description.trim()
        );
    }

    // Create a new incident with AI classification
    @PostMapping
    @Transactional
    public ResponseEntity<Incident> createIncident(
            @RequestBody Map<String, String> request) {

        String title = request.get("title");
        String sourceIp = request.get("sourceIp");
        String severity = request.get("severity");
        String description = request.get("description");

        if (title == null || title.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incident title is required");
        }

        if (sourceIp == null || sourceIp.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Source IP is required");
        }

        if (severity == null || severity.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Severity is required");
        }

        severity = severity.trim().toUpperCase(Locale.ROOT);

        if (!List.of("LOW", "MEDIUM", "HIGH", "CRITICAL")
                .contains(severity)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid incident severity");
        }

        Incident incident = new Incident();

        incident.setTitle(title.trim());
        incident.setSourceIp(sourceIp.trim());
        incident.setSeverity(severity);
        incident.setDescription(
                description == null ? "" : description.trim());
        incident.setStatus("OPEN");

        Incident savedIncident = incidentRepository.save(incident);

        activityService.logActivity(
                savedIncident,
                "INCIDENT_CREATED",
                "Incident created with severity " + severity,
                null,
                "OPEN"
        );

        try {
            AIClassificationService.AIClassificationResponse aiResult
                    = aiClassificationService.classify(
                            savedIncident.getTitle(),
                            savedIncident.getDescription()
                    );

            savedIncident.setAiCategory(
                    aiResult.predicted_category());

            savedIncident.setAiConfidence(
                    aiResult.model_score_percent());

            savedIncident.setAiReviewRequired(
                    aiResult.review_required());

            savedIncident = incidentRepository.save(savedIncident);

            activityService.logActivity(
                    savedIncident,
                    "AI_CLASSIFICATION_COMPLETED",
                    "AI category: " + aiResult.predicted_category()
                    + ", confidence: "
                    + aiResult.model_score_percent()
                    + "%, review required: "
                    + aiResult.review_required(),
                    null,
                    aiResult.predicted_category()
            );

        } catch (IllegalStateException error) {

            savedIncident.setAiCategory("UNAVAILABLE");
            savedIncident.setAiConfidence(0.0);
            savedIncident.setAiReviewRequired(true);

            savedIncident = incidentRepository.save(savedIncident);

            activityService.logActivity(
                    savedIncident,
                    "AI_CLASSIFICATION_FAILED",
                    "AI classification unavailable. Human review required.",
                    null,
                    "UNAVAILABLE"
            );
        }

        // Automatically assign the incident to the least-loaded analyst
        savedIncident = assignmentService.autoAssignAnalyst(
                savedIncident.getId()
        );

        if (savedIncident.getAssignedAnalyst() != null) {

            User assignedAnalyst = savedIncident.getAssignedAnalyst();

            activityService.logActivity(
                    savedIncident,
                    "AUTO_ASSIGNED",
                    "Incident automatically assigned to "
                    + assignedAnalyst.getUsername(),
                    "Not assigned",
                    assignedAnalyst.getUsername()
            );
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedIncident);
    }

    // Update incident status
    @PatchMapping("/{id}/status")
    @Transactional
    public Incident updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Incident not found"
                ));

        String newStatus = request.get("status");

        if (newStatus == null
                || !List.of("OPEN", "INVESTIGATING", "RESOLVED")
                        .contains(newStatus.trim().toUpperCase(Locale.ROOT))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid incident status"
            );
        }

        String previousStatus = incident.getStatus();
        String normalizedStatus
                = newStatus.trim().toUpperCase(Locale.ROOT);

        incident.setStatus(normalizedStatus);

        Incident updatedIncident = incidentRepository.save(incident);

        if (!normalizedStatus.equalsIgnoreCase(previousStatus)) {
            activityService.logActivity(
                    updatedIncident,
                    "STATUS_CHANGED",
                    "Incident status changed",
                    previousStatus,
                    normalizedStatus
            );
        }

        return updatedIncident;
    }

    // Save investigation notes
    @PatchMapping("/{id}/notes")
    @Transactional
    public Incident updateInvestigationNotes(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Incident not found"
                ));

        String notes = request.get("investigationNotes");

        if (notes == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Investigation notes are required"
            );
        }

        if (notes.length() > 5000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Investigation notes cannot exceed 5000 characters"
            );
        }

        boolean notesChanged = !notes.trim().equals(
                incident.getInvestigationNotes() == null
                ? ""
                : incident.getInvestigationNotes()
        );

        incident.setInvestigationNotes(notes.trim());

        Incident updatedIncident = incidentRepository.save(incident);

        if (notesChanged) {
            activityService.logActivity(
                    updatedIncident,
                    "NOTES_UPDATED",
                    "Investigation notes updated",
                    null,
                    "UPDATED"
            );
        }

        return updatedIncident;
    }

    // Assign analyst to an incident
    @PatchMapping("/{id}/assign")
    @Transactional
    public Incident assignAnalyst(
            @PathVariable Long id,
            @RequestBody AssignAnalystRequest request) {

        if (request == null || request.getAnalystId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Analyst ID is required"
            );
        }

        Incident existingIncident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Incident not found"
                ));

        User previousAnalyst = existingIncident.getAssignedAnalyst();

        String previousAnalystName = previousAnalyst == null
                ? "Not assigned"
                : previousAnalyst.getUsername();

        Incident updatedIncident = assignmentService.assignAnalyst(
                id,
                request.getAnalystId()
        );

        User newAnalyst = updatedIncident.getAssignedAnalyst();
        String newAnalystName = newAnalyst.getUsername();

        if (!newAnalystName.equals(previousAnalystName)) {
            activityService.logActivity(
                    updatedIncident,
                    "ANALYST_ASSIGNED",
                    "Incident analyst assignment changed",
                    previousAnalystName,
                    newAnalystName
            );
        }

        return updatedIncident;
    }
}
