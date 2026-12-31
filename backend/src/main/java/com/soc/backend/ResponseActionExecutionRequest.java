package com.soc.backend;

import jakarta.validation.constraints.Size;

public record ResponseActionExecutionRequest(
        @Size(max = 2000,
                message = "Execution notes cannot exceed 2000 characters")
        String executionNotes
        ) {

}
