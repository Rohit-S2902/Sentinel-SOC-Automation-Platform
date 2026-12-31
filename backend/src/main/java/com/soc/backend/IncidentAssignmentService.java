package com.soc.backend;

import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class IncidentAssignmentService {

    private static final List<String> ACTIVE_STATUSES
            = List.of("OPEN", "INVESTIGATING");

    private final IncidentRepository incidentRepository;
    private final UserRepository userRepository;

    public IncidentAssignmentService(
            IncidentRepository incidentRepository,
            UserRepository userRepository) {

        this.incidentRepository = incidentRepository;
        this.userRepository = userRepository;
    }

    // Manually assign an analyst (Administrator feature)
    @Transactional
    public Incident assignAnalyst(Long incidentId, Long analystId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        User analyst = userRepository.findById(analystId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Analyst not found"
                ));

        if (!"ANALYST".equalsIgnoreCase(analyst.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user does not have the ANALYST role"
            );
        }

        incident.setAssignedAnalyst(analyst);

        return incidentRepository.save(incident);
    }

    // Automatically assign the least-loaded analyst
    @Transactional
    public Incident autoAssignAnalyst(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));

        // Do not automatically assign resolved incidents.
        if ("RESOLVED".equalsIgnoreCase(incident.getStatus())) {
            return incident;
        }

        List<User> analysts = userRepository
                .findByRoleIgnoreCase("ANALYST");

        if (analysts.isEmpty()) {
            return incident;
        }

        // Find analyst with the lowest active workload.
        // Exclude the current incident from the workload count.
        User selectedAnalyst = analysts.stream()
                .min(Comparator
                        .comparingLong((User analyst)
                                -> incidentRepository
                                        .countByAssignedAnalyst_IdAndStatusInAndIdNot(
                                                analyst.getId(),
                                                ACTIVE_STATUSES,
                                                incidentId
                                        ))
                        .thenComparing(User::getId))
                .orElse(null);

        if (selectedAnalyst != null) {
            incident.setAssignedAnalyst(selectedAnalyst);

            return incidentRepository.save(incident);
        }

        return incident;
    }

    // Retrieve all analysts
    @Transactional(readOnly = true)
    public List<User> getAnalysts() {

        return userRepository.findByRoleIgnoreCase("ANALYST");
    }
}
