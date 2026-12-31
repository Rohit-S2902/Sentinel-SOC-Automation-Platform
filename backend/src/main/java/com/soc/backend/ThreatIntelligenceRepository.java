package com.soc.backend;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ThreatIntelligenceRepository
        extends JpaRepository<ThreatIntelligenceResult, Long> {

    List<ThreatIntelligenceResult> findByIncidentIdOrderByCheckedAtDesc(
            Long incidentId
    );

}
