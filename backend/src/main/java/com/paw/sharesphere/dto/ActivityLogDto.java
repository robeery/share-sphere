package com.paw.sharesphere.dto;

import com.paw.sharesphere.model.enums.ActivityType;

import java.time.LocalDateTime;

public record ActivityLogDto(
        Long id,
        ActivityType activityType,
        String description,
        String entityType,
        Long entityId,
        String entityName,
        UserBasicDto user,
        LocalDateTime createdAt
) {}

