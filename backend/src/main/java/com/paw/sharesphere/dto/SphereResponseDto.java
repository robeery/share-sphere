package com.paw.sharesphere.dto;

import java.time.LocalDateTime;

public record SphereResponseDto(
        Long id,
        String name,
        String description,
        String role,
        LocalDateTime createdAt
) {}