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

import java.util.List;

@RestController
@RequestMapping("/api/spheres/{sphereId}/folders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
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

    @GetMapping
    @PreAuthorize("@permissionService.isMember(#sphereId, authentication.name)")
    public ResponseEntity<List<FolderResponseDto>> getFolders(
            @PathVariable Long sphereId,
            @RequestParam(required = false) Long parentId,
            Authentication authentication
    ) {
        List<FolderResponseDto> folders = folderService.getFolders(sphereId, parentId);
        return ResponseEntity.ok(folders);
    }

    @DeleteMapping("/{folderId}")
    @PreAuthorize("@permissionService.canDeleteContent(#sphereId, authentication.name)")
    public ResponseEntity<Void> deleteFolder(
            @PathVariable Long sphereId,
            @PathVariable Long folderId,
            Authentication authentication
    ) {
        folderService.deleteFolder(sphereId, folderId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
