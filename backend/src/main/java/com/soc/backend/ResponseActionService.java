package com.soc.backend;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResponseActionService {

    private final ResponseActionRepository responseActionRepository;
    private final IncidentRepository incidentRepository;
    private final UserRepository userRepository;
    private final IncidentActivityService activityService;

    public ResponseActionService(
            ResponseActionRepository responseActionRepository,
            IncidentRepository incidentRepository,
            UserRepository userRepository,
            IncidentActivityService activityService) {

        this.responseActionRepository = responseActionRepository;
        this.incidentRepository = incidentRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
    }

    // Get currently authenticated user
    private User getCurrentUser() {

        Authentication authentication
                = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Authenticated user not found"
                ));
    }

    // Check whether the current user can execute an action
    private void validateExecutionPermission(
            ResponseAction action,
            User currentUser) {

        String role = currentUser.getRole();

        // Administrators can execute any approved response action
        if ("ADMIN".equalsIgnoreCase(role)) {
            return;
        }

        // Only analysts can execute actions besides administrators
        if (!"ANALYST".equalsIgnoreCase(role)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to execute response actions"
            );
        }

        User assignedAnalyst
                = action.getIncident().getAssignedAnalyst();

        // Analyst must be assigned to the incident
        if (assignedAnalyst == null
                || !Objects.equals(
                        assignedAnalyst.getId(),
                        currentUser.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the analyst assigned to this incident can execute its response actions"
            );
        }
    }

    // Create a response action
    @Transactional
    public ResponseAction createAction(
            Long incidentId,
            String actionTitle,
            String description) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        if (actionTitle == null || actionTitle.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Action title is required"
            );
        }

        User currentUser = getCurrentUser();

        ResponseAction action = new ResponseAction();

        action.setIncident(incident);
        action.setCreatedBy(currentUser);
        action.setActionTitle(actionTitle.trim());
        action.setDescription(description);
        action.setStatus("PENDING_APPROVAL");

        ResponseAction savedAction
                = responseActionRepository.save(action);

        activityService.logActivity(
                incident,
                "RESPONSE_ACTION_CREATED",
                "Response action created: " + actionTitle,
                "",
                "PENDING_APPROVAL"
        );

        return savedAction;
    }

    // Retrieve response actions for an incident
    @Transactional(readOnly = true)
    public List<ResponseAction> getActions(Long incidentId) {

        if (!incidentRepository.existsById(incidentId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Incident not found"
            );
        }

        return responseActionRepository
                .findByIncidentIdOrderByCreatedAtDesc(incidentId);
    }

    // Approve a response action
    @Transactional
    public ResponseAction approveAction(
            Long actionId,
            String reviewNotes) {

        ResponseAction action = getAction(actionId);

        User reviewer = getCurrentUser();

        if (!"ADMIN".equalsIgnoreCase(reviewer.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only administrators can approve response actions"
            );
        }

        if (!"PENDING_APPROVAL".equals(action.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending actions can be approved"
            );
        }

        action.setReviewedBy(reviewer);
        action.setReviewedAt(LocalDateTime.now());
        action.setReviewNotes(reviewNotes);
        action.setStatus("APPROVED");

        ResponseAction savedAction
                = responseActionRepository.save(action);

        activityService.logActivity(
                action.getIncident(),
                "RESPONSE_ACTION_APPROVED",
                "Response action approved: " + action.getActionTitle(),
                "PENDING_APPROVAL",
                "APPROVED"
        );

        return savedAction;
    }

    // Reject a response action
    @Transactional
    public ResponseAction rejectAction(
            Long actionId,
            String reviewNotes) {

        ResponseAction action = getAction(actionId);

        User reviewer = getCurrentUser();

        if (!"ADMIN".equalsIgnoreCase(reviewer.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only administrators can reject response actions"
            );
        }

        if (!"PENDING_APPROVAL".equals(action.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending actions can be rejected"
            );
        }

        action.setReviewedBy(reviewer);
        action.setReviewedAt(LocalDateTime.now());
        action.setReviewNotes(reviewNotes);
        action.setStatus("REJECTED");

        ResponseAction savedAction
                = responseActionRepository.save(action);

        activityService.logActivity(
                action.getIncident(),
                "RESPONSE_ACTION_REJECTED",
                "Response action rejected: " + action.getActionTitle(),
                "PENDING_APPROVAL",
                "REJECTED"
        );

        return savedAction;
    }

    // Start an approved response action
    @Transactional
    public ResponseAction startAction(Long actionId) {

        ResponseAction action = getAction(actionId);

        User currentUser = getCurrentUser();

        validateExecutionPermission(action, currentUser);

        if (!"APPROVED".equals(action.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only approved actions can be started"
            );
        }

        action.setStatus("IN_PROGRESS");
        action.setStartedAt(LocalDateTime.now());
        action.setStartedBy(currentUser);
        ResponseAction savedAction
                = responseActionRepository.save(action);

        activityService.logActivity(
                action.getIncident(),
                "RESPONSE_ACTION_STARTED",
                "Response action started: " + action.getActionTitle(),
                "APPROVED",
                "IN_PROGRESS"
        );

        return savedAction;
    }

    // Complete an action
    @Transactional
    public ResponseAction completeAction(
            Long actionId,
            String executionNotes) {

        ResponseAction action = getAction(actionId);

        User currentUser = getCurrentUser();

        validateExecutionPermission(action, currentUser);

        if (!"IN_PROGRESS".equals(action.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only in-progress actions can be completed"
            );
        }

        action.setStatus("COMPLETED");
        action.setExecutionNotes(executionNotes);
        action.setCompletedAt(LocalDateTime.now());
        action.setCompletedBy(currentUser);
        ResponseAction savedAction
                = responseActionRepository.save(action);

        activityService.logActivity(
                action.getIncident(),
                "RESPONSE_ACTION_COMPLETED",
                "Response action completed: " + action.getActionTitle(),
                "IN_PROGRESS",
                "COMPLETED"
        );

        return savedAction;
    }

    // Mark an action as failed
    @Transactional
    public ResponseAction failAction(
            Long actionId,
            String executionNotes) {

        ResponseAction action = getAction(actionId);

        User currentUser = getCurrentUser();

        validateExecutionPermission(action, currentUser);

        if (!"IN_PROGRESS".equals(action.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only in-progress actions can be marked failed"
            );
        }

        action.setStatus("FAILED");
        action.setExecutionNotes(executionNotes);
        action.setCompletedAt(LocalDateTime.now());
        action.setCompletedBy(currentUser);

        ResponseAction savedAction
                = responseActionRepository.save(action);

        activityService.logActivity(
                action.getIncident(),
                "RESPONSE_ACTION_FAILED",
                "Response action failed: " + action.getActionTitle(),
                "IN_PROGRESS",
                "FAILED"
        );

        return savedAction;
    }

    // Find action by ID
    private ResponseAction getAction(Long actionId) {

        return responseActionRepository.findByIdForUpdate(actionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Response action not found"
                ));
    }
}
