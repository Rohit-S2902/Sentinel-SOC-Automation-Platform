package com.soc.backend;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/playbooks")
@CrossOrigin(origins = "http://localhost:5173")
public class ResponsePlaybookController {

    private final ResponsePlaybookService playbookService;

    public ResponsePlaybookController(
            ResponsePlaybookService playbookService) {

        this.playbookService = playbookService;
    }

    @PostMapping("/incident/{incidentId}/generate")
    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    public List<ResponseAction> generatePlaybook(
            @PathVariable Long incidentId) {

        return playbookService.generatePlaybook(incidentId);
    }
}
