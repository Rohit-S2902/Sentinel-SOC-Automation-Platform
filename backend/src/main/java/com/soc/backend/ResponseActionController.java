package com.soc.backend;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/response-actions")
@CrossOrigin(origins = "http://localhost:5173")
public class ResponseActionController {

    private final ResponseActionService responseActionService;

    public ResponseActionController(
            ResponseActionService responseActionService) {
        this.responseActionService = responseActionService;
    }

    @PostMapping("/incident/{incidentId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseAction createAction(
            @PathVariable Long incidentId,
            @Valid @RequestBody ResponseActionRequest request) {

        return responseActionService.createAction(
                incidentId,
                request.actionTitle(),
                request.description()
        );
    }

    @GetMapping("/incident/{incidentId}")
    public List<ResponseAction> getActions(
            @PathVariable Long incidentId) {

        return responseActionService.getActions(incidentId);
    }

    @PatchMapping("/{actionId}/approve")
    public ResponseAction approveAction(
            @PathVariable Long actionId,
            @Valid @RequestBody(required = false) ResponseActionReviewRequest request) {

        String notes = request == null ? null : request.reviewNotes();

        return responseActionService.approveAction(actionId, notes);
    }

    @PatchMapping("/{actionId}/reject")
    public ResponseAction rejectAction(
            @PathVariable Long actionId,
            @Valid @RequestBody(required = false) ResponseActionReviewRequest request) {

        String notes = request == null ? null : request.reviewNotes();

        return responseActionService.rejectAction(actionId, notes);
    }

    @PatchMapping("/{actionId}/start")
    public ResponseAction startAction(
            @PathVariable Long actionId) {

        return responseActionService.startAction(actionId);
    }

    @PatchMapping("/{actionId}/complete")
    public ResponseAction completeAction(
            @PathVariable Long actionId,
            @Valid @RequestBody(required = false) ResponseActionExecutionRequest request) {

        String notes = request == null
                ? null
                : request.executionNotes();

        return responseActionService.completeAction(actionId, notes);
    }

    @PatchMapping("/{actionId}/fail")
    public ResponseAction failAction(
            @PathVariable Long actionId,
            @Valid @RequestBody(required = false) ResponseActionExecutionRequest request) {

        String notes = request == null
                ? null
                : request.executionNotes();

        return responseActionService.failAction(actionId, notes);
    }
}
