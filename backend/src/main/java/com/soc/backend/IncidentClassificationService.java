package com.soc.backend;

import java.util.Locale;

import org.springframework.stereotype.Service;

@Service
public class IncidentClassificationService {

    public String classifyIncident(String title, String description) {

        String text = ((title == null ? "" : title) + " "
                + (description == null ? "" : description))
                .toLowerCase(Locale.ROOT);

        if (containsAny(text, "brute force", "failed login",
                "multiple login attempts", "password guessing")) {
            return "BRUTE_FORCE";
        }

        if (containsAny(text, "malware", "ransomware",
                "trojan", "virus", "malicious software")) {
            return "MALWARE";
        }

        if (containsAny(text, "phishing", "suspicious email",
                "email spoofing")) {
            return "PHISHING";
        }

        if (containsAny(text, "network traffic", "port scan",
                "ddos", "denial of service", "network attack")) {
            return "NETWORK_ATTACK";
        }

        if (containsAny(text, "unauthorized access",
                "privilege escalation", "unauthorized login",
                "access violation")) {
            return "UNAUTHORIZED_ACCESS";
        }

        return "OTHER";
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }
}
