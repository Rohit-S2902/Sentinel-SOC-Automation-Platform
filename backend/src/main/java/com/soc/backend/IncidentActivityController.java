package com.soc.backend;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/incidents")
public class IncidentActivityController {

    private final IncidentRepository incidentRepository;
    private final IncidentActivityRepository activityRepository;

    public IncidentActivityController(
            IncidentRepository incidentRepository,
            IncidentActivityRepository activityRepository) {

        this.incidentRepository = incidentRepository;
        this.activityRepository = activityRepository;
    }

    @GetMapping("/{id}/activities")
    public List<IncidentActivityResponse> getIncidentActivities(
            @PathVariable Long id) {

        if (!incidentRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Incident not found"
            );
        }

        return activityRepository.findActivityResponsesByIncidentId(id);
    }
}
