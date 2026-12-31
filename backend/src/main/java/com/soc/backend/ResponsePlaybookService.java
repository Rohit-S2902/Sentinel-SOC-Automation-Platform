package com.soc.backend;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResponsePlaybookService {

    private final IncidentRepository incidentRepository;
    private final ResponseActionService responseActionService;

    public ResponsePlaybookService(
            IncidentRepository incidentRepository,
            ResponseActionService responseActionService) {

        this.incidentRepository = incidentRepository;
        this.responseActionService = responseActionService;
    }

    @Transactional
    public List<ResponseAction> generatePlaybook(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        String severity = incident.getSeverity() == null
                ? "LOW"
                : incident.getSeverity().trim().toUpperCase(Locale.ROOT);

        List<PlaybookAction> actions = getActionsForSeverity(severity);

        List<ResponseAction> generatedActions = new ArrayList<>();

        String category = incident.getAiCategory() == null
                ? "GENERAL SECURITY"
                : incident.getAiCategory().replace('_', ' ');

        List<ResponseAction> existingActions
                = responseActionService.getActions(incidentId);

        for (PlaybookAction action : actions) {

            String title = action.title();

            ResponseAction existingAction = existingActions.stream()
                    .filter(existing
                            -> title.equals(existing.getActionTitle()))
                    .findFirst()
                    .orElse(null);

            if (existingAction != null) {
                generatedActions.add(existingAction);
                continue;
            }

            String description = action.description()
                    + " Incident category: " + category
                    + ". Source IP: "
                    + (incident.getSourceIp() == null
                    ? "Not available"
                    : incident.getSourceIp())
                    + ". Human review is required before execution.";

            ResponseAction savedAction
                    = responseActionService.createAction(
                            incidentId,
                            title,
                            description
                    );

            generatedActions.add(savedAction);
        }

        return generatedActions;
    }

    private List<PlaybookAction> getActionsForSeverity(String severity) {

        return switch (severity) {

            case "CRITICAL" ->
                List.of(
                new PlaybookAction(
                "CRITICAL: Priority Incident Investigation",
                "Immediately investigate incident evidence and determine potential impact."
                ),
                new PlaybookAction(
                "CRITICAL: Containment Assessment",
                "Assess containment options and document the risks before any security changes."
                ),
                new PlaybookAction(
                "CRITICAL: Escalate Security Incident",
                "Escalate the incident to the security administrator for urgent review."
                )
                );

            case "HIGH" ->
                List.of(
                new PlaybookAction(
                "HIGH: Investigate Security Logs",
                "Review relevant authentication, network and system logs."
                ),
                new PlaybookAction(
                "HIGH: Threat Impact Assessment",
                "Assess affected systems, suspicious indicators and possible business impact."
                ),
                new PlaybookAction(
                "HIGH: Escalate to Security Administrator",
                "Prepare investigation findings for administrator review."
                )
                );

            case "MEDIUM" ->
                List.of(
                new PlaybookAction(
                "MEDIUM: Analyst Investigation",
                "Investigate the incident and verify the reported security activity."
                ),
                new PlaybookAction(
                "MEDIUM: Collect Investigation Evidence",
                "Collect and document relevant logs, indicators and observations."
                )
                );

            case "LOW" ->
                List.of(
                new PlaybookAction(
                "LOW: Monitor Security Activity",
                "Monitor related security events for additional suspicious activity."
                ),
                new PlaybookAction(
                "LOW: Document Incident Findings",
                "Document observations and update the incident investigation notes."
                )
                );

            default ->
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Unsupported incident severity: " + severity
                );
        };
    }

    private record PlaybookAction(
            String title,
            String description
            ) {

    }
}
