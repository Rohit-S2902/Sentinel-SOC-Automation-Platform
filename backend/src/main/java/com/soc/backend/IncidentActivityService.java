package com.soc.backend;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IncidentActivityService {

    private final IncidentActivityRepository activityRepository;
    private final UserRepository userRepository;

    public IncidentActivityService(
            IncidentActivityRepository activityRepository,
            UserRepository userRepository) {

        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void logActivity(
            Incident incident,
            String action,
            String details,
            String previousValue,
            String newValue) {

        Authentication authentication
                = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {

            throw new IllegalStateException(
                    "Authenticated user not found"
            );
        }

        String email = authentication.getName();

        User performedBy = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "User not found: " + email
                ));

        IncidentActivity activity = new IncidentActivity();

        activity.setIncident(incident);
        activity.setPerformedBy(performedBy);
        activity.setAction(action);
        activity.setDetails(details);
        activity.setPreviousValue(previousValue);
        activity.setNewValue(newValue);

        activityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<IncidentActivityResponse> getActivities(Long incidentId
    ) {
        return activityRepository.findActivityResponsesByIncidentId(incidentId);
    }
}
