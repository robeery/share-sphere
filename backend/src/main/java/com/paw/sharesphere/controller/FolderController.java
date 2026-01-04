package com.paw.sharesphere.controller;

import com.paw.sharesphere.dto.FolderDto;
import com.paw.sharesphere.dto.FolderResponseDto;
import com.paw.sharesphere.service.FolderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/spheres/{sphereId}/folders")
@RequiredArgsConstructor
public class FolderController {

    private final FolderService folderService;

    @PostMapping
    @PreAuthorize("@permissionService.canCreateContent(#sphereId, authentication.name)")
    public ResponseEntity<FolderResponseDto> createFolder(
            @PathVariable Long sphereId,
            @Valid @RequestBody FolderDto dto,
            Authentication authentication
    ) {
        FolderResponseDto created = folderService.createFolder(sphereId, dto, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
