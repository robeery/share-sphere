package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.*;
import com.paw.sharesphere.model.*;
import com.paw.sharesphere.model.enums.ActivityType;
import com.paw.sharesphere.model.enums.SphereRole;
import com.paw.sharesphere.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SphereService {

    private final SphereRepository sphereRepository;
    private final SphereMemberRepository sphereMemberRepository;
    private final UserRepository userRepository;
    private final SphereInvitationRepository invitationRepository;
    private final EmailService emailService;
    private final DocumentRepository documentRepository;
    private final ActivityLogService activityLogService;

    @Transactional
    public SphereResponseDto createSphere(SphereDto dto, String userEmail) {
        User owner = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Sphere sphere = new Sphere();
        sphere.setName(dto.name());
        sphere.setDescription(dto.description());
        sphere.setCreatedAt(LocalDateTime.now(ZoneId.of("Europe/Bucharest")));

        sphere = sphereRepository.save(sphere);

        SphereMember membership = SphereMember.builder()
                .sphere(sphere)
                .user(owner)
                .role(SphereRole.OWNER)
                .build();

        sphereMemberRepository.save(membership);

        // Log activity
        activityLogService.logActivity(
                sphere,
                owner,
                ActivityType.SPHERE_CREATED,
                String.format("%s %s created the sphere", owner.getFirstName(), owner.getLastName()),
                "SPHERE",
                sphere.getId(),
                sphere.getName()
        );

        return mapToResponse(sphere, SphereRole.OWNER);
    }

    private SphereResponseDto mapToResponse(Sphere sphere, SphereRole role) {
        return new SphereResponseDto(
                sphere.getId(),
                sphere.getName(),
                sphere.getDescription(),
                role.name(),
                sphere.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<SphereResponseDto> getUserSpheres(String userEmail) {
        List<Sphere> spheres = sphereRepository.findAllByUserEmail(userEmail);

        return spheres.stream()
                .map(sphere -> {
                    SphereRole role = sphere.getMembers().stream()
                            .filter(m -> m.getUser().getEmail().equals(userEmail))
                            .findFirst()
                            .map(SphereMember::getRole)
                            .orElse(SphereRole.VIEWER);

                    return mapToResponse(sphere, role);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public SphereResponseDto getSphere(Long sphereId, String userEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        boolean member = sphere.getMembers().stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(userEmail));
        if (!member) {
            throw new RuntimeException("User is not a member of the sphere");
        }

        SphereRole role = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(userEmail))
                .findFirst()
                .map(SphereMember::getRole)
                .orElse(SphereRole.VIEWER);

        return mapToResponse(sphere, role);
    }

    public SphereResponseDto getSphereById(Long sphereId, String userEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        SphereMember member = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(userEmail))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Access Denied: You are not a member of this sphere"));

        return mapToResponse(sphere, member.getRole());
    }

    @Transactional(readOnly = true)
    public SphereDetailResponseDto getSphereDetail(Long sphereId, String userEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        SphereMember memberRecord = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(userEmail))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Access Denied: You are not a member of this sphere"));

        // Find owner
        User owner = sphere.getMembers().stream()
                .filter(m -> m.getRole() == SphereRole.OWNER)
                .map(SphereMember::getUser)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Sphere owner not found"));

        UserDto ownerDto = new UserDto(owner.getId(), owner.getEmail(), owner.getFirstName(), owner.getLastName());

        // Map members
        List<SphereMemberDto> membersDto = sphere.getMembers().stream()
                .map(m -> new SphereMemberDto(
                        m.getUser().getId(),
                        m.getUser().getEmail(),
                        m.getUser().getFirstName(),
                        m.getUser().getLastName(),
                        m.getRole().name(),
                        m.getJoinedAt()
                ))
                .toList();

        // Get recent documents (top 5)
        List<Document> documents = documentRepository.findAllBySphereId(sphereId);
        List<DocumentResponseDto> recentDocsDto = documents.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .map(d -> new DocumentResponseDto(
                        d.getId(),
                        d.getFileName(),
                        d.getFileType(),
                        d.getSize(),
                        "System", // TODO: Add uploadedBy user reference to Document model
                        d.getCreatedAt(),
                        d.getCreatedAt()
                ))
                .toList();

        return new SphereDetailResponseDto(
                sphere.getId(),
                sphere.getName(),
                sphere.getDescription(),
                memberRecord.getRole().name(),
                sphere.getMembers().size(),
                documents.size(),
                sphere.getCreatedAt(),
                ownerDto,
                membersDto,
                recentDocsDto
        );
    }

    // --- TICKET #24: Invite User ---
    @Transactional
    public void inviteUser(Long sphereId, String inviterEmail, String targetEmail) {
        log.info("Inviting {} to sphere {} by {}", targetEmail, sphereId, inviterEmail);

        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        SphereMember inviter = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(inviterEmail))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("You are not a member of this sphere"));

        if (inviter.getRole() != SphereRole.OWNER && inviter.getRole() != SphereRole.ADMIN) {
            throw new RuntimeException("Only Owners and Admins can invite new members");
        }

        var userOptional = userRepository.findByEmail(targetEmail);

        if (userOptional.isPresent()) {
            User targetUser = userOptional.get();

            boolean alreadyMember = sphere.getMembers().stream()
                    .anyMatch(m -> m.getUser().getId().equals(targetUser.getId()));

            if (alreadyMember) {
                throw new RuntimeException("User is already a member of this sphere");
            }

            SphereMember newMembership = SphereMember.builder()
                    .sphere(sphere)
                    .user(targetUser)
                    .role(SphereRole.VIEWER)
                    .build();

            sphereMemberRepository.save(newMembership);
            log.info("User {} added directly to sphere {}", targetEmail, sphereId);

            // Log activity
            activityLogService.logActivity(
                    sphere,
                    inviter.getUser(),
                    ActivityType.MEMBER_ADDED,
                    String.format("%s %s added %s %s to the sphere",
                            inviter.getUser().getFirstName(), inviter.getUser().getLastName(),
                            targetUser.getFirstName(), targetUser.getLastName()),
                    "MEMBER",
                    targetUser.getId(),
                    targetUser.getEmail()
            );

        } else {
            log.info("User {} not found, sending invitation email", targetEmail);

            boolean invitationExists = invitationRepository.findAllByEmail(targetEmail).stream()
                    .anyMatch(inv -> inv.getSphere().getId().equals(sphereId));

            if (invitationExists) {
                throw new RuntimeException("Invitation already sent to this email");
            }

            SphereInvitation invitation = SphereInvitation.builder()
                    .email(targetEmail)
                    .sphere(sphere)
                    .invitedBy(inviterEmail)
                    .build();

            invitationRepository.save(invitation);

            try {
                log.info("Sending invitation email to {}", targetEmail);
                emailService.sendInvitationEmail(targetEmail, sphere.getName());
                log.info("Invitation email sent successfully to {}", targetEmail);

                // Log activity
                activityLogService.logActivity(
                        sphere,
                        inviter.getUser(),
                        ActivityType.INVITATION_SENT,
                        String.format("%s %s sent invitation to %s",
                                inviter.getUser().getFirstName(), inviter.getUser().getLastName(), targetEmail),
                        "INVITATION",
                        invitation.getId(),
                        targetEmail
                );
            } catch (Exception e) {
                log.error("Error sending invitation email to {}: {}", targetEmail, e.getMessage(), e);
                // Don't fail - invitation is saved
            }
        }
    }

    @Transactional
    public SphereResponseDto updateSphere(Long sphereId, SphereDto dto, String userEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        SphereMember member = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(userEmail))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Access Denied: You are not a member of this sphere"));

        if (member.getRole() != SphereRole.OWNER && member.getRole() != SphereRole.ADMIN) {
            throw new RuntimeException("Only Owners and Admins can update sphere details");
        }

        sphere.setName(dto.name());
        sphere.setDescription(dto.description());
        sphere = sphereRepository.save(sphere);

        // Log activity
        activityLogService.logActivity(
                sphere,
                member.getUser(),
                ActivityType.SPHERE_UPDATED,
                String.format("%s %s updated sphere details",
                        member.getUser().getFirstName(), member.getUser().getLastName()),
                "SPHERE",
                sphere.getId(),
                sphere.getName()
        );

        return mapToResponse(sphere, member.getRole());
    }

    @Transactional
    public void deleteSphere(Long sphereId, String userEmail) {
        log.info("Attempting to delete sphere: {} by user: {}", sphereId, userEmail);

        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        SphereMember member = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(userEmail))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Access Denied: You are not a member of this sphere"));

        if (member.getRole() != SphereRole.OWNER) {
            throw new RuntimeException("Only the Owner can delete the sphere");
        }

        log.info("Deleting sphere: {} with {} members and {} documents",
            sphereId, sphere.getMembers().size(), sphere.getDocuments().size());

        // Log activity before deletion
        activityLogService.logActivity(
                sphere,
                member.getUser(),
                ActivityType.SPHERE_DELETED,
                String.format("%s %s deleted the sphere",
                        member.getUser().getFirstName(), member.getUser().getLastName()),
                "SPHERE",
                sphere.getId(),
                sphere.getName()
        );

        sphereRepository.delete(sphere);
        log.info("Sphere deleted successfully: {}", sphereId);
    }

    @Transactional
    public void removeMemberFromSphere(Long sphereId, Long userId, String requesterEmail) {
        log.info("Attempting to remove user ID {} from sphere {} by {}", userId, sphereId, requesterEmail);

        try {
            Sphere sphere = sphereRepository.findById(sphereId)
                    .orElseThrow(() -> new RuntimeException("Sphere not found"));

            // Initialize the members collection to avoid LazyInitializationException
            org.hibernate.Hibernate.initialize(sphere.getMembers());

            log.info("Sphere members count: {}", sphere.getMembers().size());
            log.info("Member User IDs in sphere: {}",
                    sphere.getMembers().stream().map(m -> m.getUser().getId()).toList());

            SphereMember requester = sphere.getMembers().stream()
                    .filter(m -> m.getUser().getEmail().equals(requesterEmail))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Access Denied: You are not a member of this sphere"));

            if (requester.getRole() != SphereRole.OWNER && requester.getRole() != SphereRole.ADMIN) {
                throw new RuntimeException("Only Owners and Admins can remove members");
            }

            // Find member by User ID (not SphereMember ID!)
            log.info("Looking for member with User ID: {}", userId);
            SphereMember memberToRemove = sphere.getMembers().stream()
                    .filter(m -> {
                        boolean matches = m.getUser().getId().equals(userId);
                        log.info("Comparing: m.getUser().getId()={} with userId={}, equals={}",
                                m.getUser().getId(), userId, matches);
                        return matches;
                    })
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Member not found in this sphere"));

            if (memberToRemove.getRole() == SphereRole.OWNER) {
                throw new RuntimeException("Cannot remove the sphere owner");
            }

            log.info("Removing member with User ID {} (Email: {}) from sphere {}",
                    userId, memberToRemove.getUser().getEmail(), sphereId);
            
            User removedUser = memberToRemove.getUser();

            // Remove from Sphere
            sphere.getMembers().remove(memberToRemove);
            
            // Remove from User
            User user = memberToRemove.getUser();
            if (user != null) {
                user.getSpheresJoined().remove(memberToRemove);
            }

            // Explicit delete
            sphereMemberRepository.delete(memberToRemove);
            
            // Log activity
            activityLogService.logActivity(
                    sphere,
                    requester.getUser(),
                    ActivityType.MEMBER_REMOVED,
                    String.format("%s %s removed %s %s from the sphere",
                            requester.getUser().getFirstName(), requester.getUser().getLastName(),
                            removedUser.getFirstName(), removedUser.getLastName()),
                    "MEMBER",
                    removedUser.getId(),
                    removedUser.getEmail()
            );

            log.info("Member removed successfully");
        } catch (Exception e) {
            log.error("Error in removeMemberFromSphere: ", e);
            throw e;
        }
    }

    @Transactional
    public void updateMemberRole(Long sphereId, Long userId, SphereRole newRole, String requesterEmail) {
        log.info("Attempting to update role for user ID {} in sphere {} to {} by {}",
                userId, sphereId, newRole, requesterEmail);

        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        // Initialize the members collection
        org.hibernate.Hibernate.initialize(sphere.getMembers());

        SphereMember requester = sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equals(requesterEmail))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Access Denied: You are not a member of this sphere"));

        // Only OWNER can change roles
        if (requester.getRole() != SphereRole.OWNER) {
            throw new RuntimeException("Only the Owner can change member roles");
        }

        SphereMember memberToUpdate = sphere.getMembers().stream()
                .filter(m -> m.getUser().getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Member not found in this sphere"));

        // Cannot change owner's role
        if (memberToUpdate.getRole() == SphereRole.OWNER) {
            throw new RuntimeException("Cannot change the owner's role");
        }

        // Cannot make someone else owner
        if (newRole == SphereRole.OWNER) {
            throw new RuntimeException("Cannot assign owner role to another member");
        }

        SphereRole oldRole = memberToUpdate.getRole();
        memberToUpdate.setRole(newRole);
        sphereMemberRepository.save(memberToUpdate);

        // Log activity
        User targetUser = memberToUpdate.getUser();
        activityLogService.logActivity(
                sphere,
                requester.getUser(),
                ActivityType.MEMBER_ROLE_CHANGED,
                String.format("%s %s changed %s %s's role from %s to %s",
                        requester.getUser().getFirstName(), requester.getUser().getLastName(),
                        targetUser.getFirstName(), targetUser.getLastName(),
                        oldRole.name(), newRole.name()),
                "MEMBER",
                targetUser.getId(),
                targetUser.getEmail()
        );

        log.info("Member role updated successfully: user {} role changed from {} to {}",
                userId, oldRole, newRole);
    }
}
