package com.paw.sharesphere.dto;

import jakarta.validation.constraints.NotBlank;

public record SphereDto(
        @NotBlank(message = "Name is required")
        String name,

        String description
) {}