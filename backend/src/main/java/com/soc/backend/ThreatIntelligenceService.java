package com.soc.backend;

import java.io.IOException;
import java.net.InetAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import tools.jackson.databind.ObjectMapper;

@Service
public class ThreatIntelligenceService {

    private static final String FEED_URL
            = "https://feodotracker.abuse.ch/downloads/ipblocklist.json";

    private final IncidentRepository incidentRepository;
    private final ThreatIntelligenceRepository threatRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public ThreatIntelligenceService(
            IncidentRepository incidentRepository,
            ThreatIntelligenceRepository threatRepository,
            ObjectMapper objectMapper) {

        this.incidentRepository = incidentRepository;
        this.threatRepository = threatRepository;
        this.objectMapper = objectMapper;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(java.time.Duration.ofSeconds(10))
                .version(HttpClient.Version.HTTP_1_1)
                .build();
    }

    public ThreatIntelligenceResult lookupIncident(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Incident not found: " + incidentId));

        String ip = incident.getSourceIp();

        ThreatIntelligenceResult result
                = new ThreatIntelligenceResult();

        result.setIncident(incident);
        result.setIpAddress(ip == null ? "" : ip.trim());
        result.setSource("Feodo Tracker");

        if (!isPublicIpv4(ip)) {
            result.setLookupStatus("SKIPPED_PRIVATE_OR_INVALID_IP");
            result.setDetails(
                    "Lookup skipped because the IP is invalid, "
                    + "private, local or reserved."
            );

            return threatRepository.save(result);
        }

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(FEED_URL))
                    .timeout(java.time.Duration.ofSeconds(20))
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {
                result.setLookupStatus("LOOKUP_FAILED");
                result.setDetails(
                        "Threat intelligence feed returned HTTP "
                        + response.statusCode()
                );

                return threatRepository.save(result);
            }

            List<?> records = objectMapper.readValue(
                    response.body(),
                    List.class
            );

            for (Object item : records) {

                if (!(item instanceof Map<?, ?> record)) {
                    continue;
                }

                String feedIp = getValue(record, "ip_address");

                if (ip.trim().equals(feedIp)) {

                    result.setLookupStatus("MATCH_FOUND");
                    result.setFeedStatus(
                            getValue(record, "status")
                    );
                    result.setCountry(
                            getValue(record, "country")
                    );
                    result.setAsName(
                            getValue(record, "as_name")
                    );
                    result.setMalware(
                            getValue(record, "malware")
                    );

                    result.setFirstSeen(parseDateTime(
                            getValue(record, "first_seen")
                    ));

                    result.setLastOnline(parseDate(
                            getValue(record, "last_online")
                    ));

                    result.setDetails(
                            "IP matched a Feodo Tracker record. "
                            + "Feed status: "
                            + result.getFeedStatus()
                            + ". This is threat intelligence, "
                            + "not proof of current malicious activity."
                    );

                    return threatRepository.save(result);
                }
            }

            result.setLookupStatus("NOT_FOUND");
            result.setDetails(
                    "IP address was not found in the downloaded "
                    + "Feodo Tracker feed. This does not prove "
                    + "that the IP address is safe."
            );

            return threatRepository.save(result);

        } catch (InterruptedException error) {

            Thread.currentThread().interrupt();

            result.setLookupStatus("LOOKUP_FAILED");
            result.setDetails(
                    "Threat intelligence request was interrupted."
            );

            return threatRepository.save(result);

        } catch (IOException | RuntimeException error) {

            result.setLookupStatus("LOOKUP_FAILED");
            result.setDetails(
                    "Threat intelligence lookup failed: "
                    + error.getMessage()
            );

            return threatRepository.save(result);
        }
    }

    private String getValue(
            Map<?, ?> record,
            String key) {

        Object value = record.get(key);

        return value == null ? null : value.toString();
    }

    private LocalDateTime parseDateTime(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        try {
            return LocalDateTime.parse(
                    value,
                    DateTimeFormatter.ofPattern(
                            "yyyy-MM-dd HH:mm:ss"
                    )
            );
        } catch (DateTimeParseException error) {
            return null;
        }
    }

    private LocalDateTime parseDate(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        try {
            return LocalDate.parse(value).atStartOfDay();
        } catch (DateTimeParseException error) {
            return null;
        }
    }

    private boolean isPublicIpv4(String ip) {

        if (ip == null || !ip.matches(
                "^[0-9]{1,3}(\\.[0-9]{1,3}){3}$")) {
            return false;
        }

        try {
            String[] parts = ip.split("\\.");

            int first = Integer.parseInt(parts[0]);
            int second = Integer.parseInt(parts[1]);

            for (String part : parts) {
                int value = Integer.parseInt(part);

                if (value < 0 || value > 255) {
                    return false;
                }
            }

            InetAddress address = InetAddress.getByName(ip);

            if (address.isAnyLocalAddress()
                    || address.isLoopbackAddress()
                    || address.isLinkLocalAddress()
                    || address.isSiteLocalAddress()
                    || address.isMulticastAddress()) {
                return false;
            }

            if (first == 0
                    || first >= 224
                    || (first == 100 && second >= 64 && second <= 127)
                    || (first == 192 && second == 0)
                    || (first == 192 && second == 168)
                    || (first == 198 && (second == 18 || second == 19))
                    || (first == 198 && second == 51)
                    || (first == 203 && second == 0)) {
                return false;
            }

            return true;

        } catch (IOException | NumberFormatException error) {
            return false;
        }
    }
}
