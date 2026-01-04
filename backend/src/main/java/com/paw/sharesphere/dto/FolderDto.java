package com.paw.sharesphere.dto;

import jakarta.validation.constraints.NotBlank;

public record FolderDto(
        @NotBlank String name,
        Long parentFolderId
) {}
