package com.soc.backend;

import jakarta.validation.constraints.Size;

public record ResponseActionReviewRequest(
        @Size(max = 2000,
                message = "Review notes cannot exceed 2000 characters")
        String reviewNotes
        ) {

}
