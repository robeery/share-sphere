package com.paw.sharesphere.controller;

import com.paw.sharesphere.dto.*;
import com.paw.sharesphere.service.SphereService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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
}

