package com.soc.backend;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResponseActionRequest(
        @NotBlank(message = "Action title is required")
        @Size(max = 150, message = "Action title cannot exceed 150 characters")
        String actionTitle,
        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description
        ) {

}
