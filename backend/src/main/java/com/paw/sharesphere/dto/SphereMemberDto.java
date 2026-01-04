package com.paw.sharesphere.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

public record SphereMemberDto(
        Long id,
        String email,
        String firstName,
        String lastName,
        String role,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
        LocalDateTime joinedAt
) {}

