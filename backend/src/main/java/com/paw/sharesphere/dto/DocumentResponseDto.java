package com.paw.sharesphere.dto;

public record DocumentResponseDto(
        Long id,
        String fileName,
        String fileType,
        Long size
) {}
