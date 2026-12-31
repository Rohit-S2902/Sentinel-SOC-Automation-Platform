package com.soc.backend;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentRepository
        extends JpaRepository<Incident, Long> {

    // Count active incidents assigned to an analyst.
    long countByAssignedAnalyst_IdAndStatusIn(
            Long analystId,
            List<String> statuses
    );

    // Count active incidents, excluding the current incident.
    long countByAssignedAnalyst_IdAndStatusInAndIdNot(
            Long analystId,
            List<String> statuses,
            Long incidentId
    );
}
