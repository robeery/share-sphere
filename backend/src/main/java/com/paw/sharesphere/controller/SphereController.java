package com.paw.sharesphere.controller;

import com.paw.sharesphere.dto.*;
import com.paw.sharesphere.service.ActivityLogService;
import com.paw.sharesphere.service.SphereService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/spheres")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class SphereController {

    private final SphereService sphereService;
    private final ActivityLogService activityLogService;

    @PostMapping
    public ResponseEntity<SphereResponseDto> createSphere(
            @Valid @RequestBody SphereDto dto,
            Authentication authentication
    ) {
        return ResponseEntity.ok(sphereService.createSphere(dto, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<SphereResponseDto>> getMySpheres(Authentication authentication) {
        return ResponseEntity.ok(sphereService.getUserSpheres(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SphereDetailResponseDto> getSphereDetail(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(sphereService.getSphereDetail(id, authentication.getName()));
    }

    // --- TICKET #24 ---
    @PostMapping("/{id}/invite")
    @PreAuthorize("@permissionService.canInvite(#id, authentication.name)")
    public ResponseEntity<Void> inviteUser(
            @PathVariable Long id,
            @Valid @RequestBody InviteRequestDto inviteDto,
            Authentication authentication
    ) {
        sphereService.inviteUser(id, authentication.getName(), inviteDto.email());
        return ResponseEntity.ok().build();
    }

    // Update sphere details
    @PutMapping("/{id}")
    @PreAuthorize("@permissionService.canUpdateSphere(#id, authentication.name)")
    public ResponseEntity<SphereResponseDto> updateSphere(
            @PathVariable Long id,
            @Valid @RequestBody SphereDto dto,
            Authentication authentication
    ) {
        return ResponseEntity.ok(sphereService.updateSphere(id, dto, authentication.getName()));
    }

    // Delete sphere
    @DeleteMapping("/{id}")
    @PreAuthorize("@permissionService.isOwner(#id, authentication.name)")
    public ResponseEntity<Void> deleteSphere(
            @PathVariable Long id,
            Authentication authentication
    ) {
        sphereService.deleteSphere(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    // Remove member from sphere
    @DeleteMapping("/{sphereId}/members/{userId}")
    @PreAuthorize("@permissionService.canRemoveMember(#sphereId, authentication.name)")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long sphereId,
            @PathVariable Long userId,
            Authentication authentication
    ) {
        sphereService.removeMemberFromSphere(sphereId, userId, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    // Update member role
    @PutMapping("/{sphereId}/members/{userId}/role")
    @PreAuthorize("@permissionService.isOwner(#sphereId, authentication.name)")
    public ResponseEntity<Void> updateMemberRole(
            @PathVariable Long sphereId,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateMemberRoleDto dto,
            Authentication authentication
    ) {
        sphereService.updateMemberRole(sphereId, userId, dto.role(), authentication.getName());
        return ResponseEntity.ok().build();
    }

    // Get activity logs for a sphere with pagination
    @GetMapping("/{sphereId}/activity")
    @PreAuthorize("@permissionService.isMember(#sphereId, authentication.name)")
    public ResponseEntity<ActivityLogPageDto> getActivityLogs(
            @PathVariable Long sphereId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(activityLogService.getSphereActivityLogs(sphereId, pageable));
    }
}

