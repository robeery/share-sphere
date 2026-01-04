package com.paw.sharesphere.dto;

import java.util.List;

public record ActivityLogPageDto(
        List<ActivityLogDto> activities,
        int currentPage,
        int totalPages,
        long totalElements,
        boolean hasNext,
        boolean hasPrevious
) {}

