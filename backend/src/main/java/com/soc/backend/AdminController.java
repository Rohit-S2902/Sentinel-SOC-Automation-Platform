package com.soc.backend;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, String>> adminDashboard() {

        Map<String, String> response = Map.of(
                "message", "Welcome to the Admin Dashboard",
                "access", "ADMIN_ONLY",
                "status", "SUCCESS"
        );

        return ResponseEntity.ok(response);
    }
}
