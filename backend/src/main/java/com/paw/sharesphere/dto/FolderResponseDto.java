package com.paw.sharesphere.dto;

import java.time.LocalDateTime;

public record FolderResponseDto(
        Long id,
        String name,
        Long parentId,
        Long sphereId,
        String createdBy,
        LocalDateTime createdAt
) {}
