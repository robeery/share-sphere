package com.paw.sharesphere.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;
import java.util.List;

public record SphereDetailResponseDto(
        Long id,
        String name,
        String description,
        String role,
        Integer memberCount,
        Integer documentCount,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime createdAt,
        UserDto owner,
        List<SphereMemberDto> members,
        List<DocumentResponseDto> recentDocuments
) {}

