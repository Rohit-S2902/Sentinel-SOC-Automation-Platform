package com.soc.backend;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface IncidentActivityRepository
        extends JpaRepository<IncidentActivity, Long> {

    @Query("""
        SELECT new com.soc.backend.IncidentActivityResponse(
            a.id,
            a.action,
            a.details,
            a.previousValue,
            a.newValue,
            u.username,
            u.email,
            a.createdAt
        )
        FROM IncidentActivity a
        JOIN a.performedBy u
        WHERE a.incident.id = :incidentId
        ORDER BY a.createdAt DESC
    """)
    List<IncidentActivityResponse> findActivityResponsesByIncidentId(
            @Param("incidentId") Long incidentId
    );
}
