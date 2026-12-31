package com.soc.backend;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

@Service
public class ResponseRecommendationService {

    public RecommendationResponse recommend(Incident incident) {

        // Validate incident input
        if (incident == null) {
            throw new IllegalArgumentException(
                    "Incident must not be null"
            );
        }

        // Get incident category safely
        final String rawCategory = incident.getAiCategory();

        // Normalize category without duplicate declarations
        final String normalizedCategory;

        if (rawCategory == null || rawCategory.isBlank()) {
            normalizedCategory = "OTHER";
        } else {
            normalizedCategory = rawCategory.trim()
                    .toUpperCase(Locale.ROOT);
        }

        // Generate recommendations
        List<String> actions = switch (normalizedCategory) {

            case "BRUTE_FORCE" ->
                List.of(
                "Review authentication logs for repeated failed logins.",
                "Identify affected user accounts.",
                "Check the source IP address reputation.",
                "Verify whether any login attempt succeeded.",
                "Recommend password reset or account protection measures.",
                "Escalate suspicious successful logins for analyst investigation."
                );

            case "MALWARE" ->
                List.of(
                "Identify the affected endpoint or server.",
                "Review endpoint security alerts and process activity.",
                "Check suspicious files and their hashes.",
                "Review network connections from the affected device.",
                "Recommend endpoint isolation if malware is confirmed.",
                "Preserve relevant evidence for forensic investigation."
                );

            case "PHISHING" ->
                List.of(
                "Inspect the reported email and its sender details.",
                "Review suspicious URLs and attachments.",
                "Identify users who received or interacted with the message.",
                "Check authentication logs for potentially compromised accounts.",
                "Recommend blocking confirmed malicious indicators.",
                "Notify affected users after analyst verification."
                );

            case "NETWORK_ATTACK" ->
                List.of(
                "Review firewall and network traffic logs.",
                "Identify affected network services and systems.",
                "Investigate unusual connection patterns.",
                "Check source and destination IP addresses.",
                "Review IDS/IPS alerts for related activity.",
                "Recommend firewall rule changes only after analyst approval."
                );

            case "UNAUTHORIZED_ACCESS" ->
                List.of(
                "Identify the affected account and system.",
                "Review access logs and authentication history.",
                "Verify whether the access was legitimate.",
                "Check recent permission and account changes.",
                "Recommend revoking suspicious sessions after verification.",
                "Escalate confirmed unauthorized access to the security team."
                );

            default ->
                List.of(
                "Review the incident title and description.",
                "Collect relevant system and application logs.",
                "Identify affected assets and users.",
                "Investigate the source IP address.",
                "Determine the potential business and security impact.",
                "Escalate to a security analyst for further investigation."
                );
        };

        // Generate readable category name
        final String displayCategory = normalizedCategory
                .replace('_', ' ')
                .toLowerCase(Locale.ROOT);

        // Generate summary
        String summary = "Recommended investigation actions for "
                + displayCategory
                + " incident.";

        // Return recommendation response
        return new RecommendationResponse(
                incident.getId(),
                normalizedCategory,
                incident.getSeverity(),
                incident.getAiConfidence(),
                summary,
                actions,
                true,
                "Recommendations are advisory. Analyst approval is required "
                + "before executing response actions."
        );
    }

    public record RecommendationResponse(
            Long incidentId,
            String category,
            String severity,
            Double aiConfidence,
            String summary,
            List<String> recommendedActions,
            boolean humanApprovalRequired,
            String safetyNote
            ) {

    }
}
