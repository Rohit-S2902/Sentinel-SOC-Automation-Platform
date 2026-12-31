package com.soc.backend;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

public interface ResponseActionRepository
        extends JpaRepository<ResponseAction, Long> {

    List<ResponseAction> findByIncidentIdOrderByCreatedAtDesc(
            Long incidentId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM ResponseAction a WHERE a.id = :actionId")
    Optional<ResponseAction> findByIdForUpdate(
            @Param("actionId") Long actionId
    );
}
