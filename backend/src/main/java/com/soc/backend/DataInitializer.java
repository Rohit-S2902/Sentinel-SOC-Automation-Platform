package com.soc.backend;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final IncidentRepository incidentRepository;

    public DataInitializer(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    @Override
    public void run(String... args) {

        if (incidentRepository.count() == 0) {

            incidentRepository.save(new Incident(
                    "Multiple Failed Login Attempts",
                    "192.168.1.105",
                    "HIGH",
                    "OPEN",
                    "Multiple unsuccessful login attempts detected."
            ));

            incidentRepository.save(new Incident(
                    "Suspicious Network Traffic",
                    "10.0.0.25",
                    "CRITICAL",
                    "INVESTIGATING",
                    "Unusual outbound network traffic detected."
            ));

            incidentRepository.save(new Incident(
                    "Unauthorized Access Attempt",
                    "172.16.0.12",
                    "MEDIUM",
                    "OPEN",
                    "An unauthorized access attempt was detected."
            ));

            System.out.println("SOC sample incidents inserted successfully!");

        } else {
            System.out.println("Incidents already exist. Skipping initialization.");
        }
    }
}
