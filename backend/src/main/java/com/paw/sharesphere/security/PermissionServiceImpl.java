package com.paw.sharesphere.security;

import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.SphereMember;
import com.paw.sharesphere.model.enums.SphereRole;
import com.paw.sharesphere.repository.SphereRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service("permissionService")
@RequiredArgsConstructor
public class PermissionServiceImpl implements PermissionService {

    private final SphereRepository sphereRepository;

    @Override
    @Transactional(readOnly = true)
    public boolean canInvite(Long sphereId, String inviterEmail) {
        return hasRoleInSphere(sphereId, inviterEmail, SphereRole.OWNER, SphereRole.ADMIN);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canUpdateSphere(Long sphereId, String userEmail) {
        return hasRoleInSphere(sphereId, userEmail, SphereRole.OWNER, SphereRole.ADMIN);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isOwner(Long sphereId, String userEmail) {
        return hasRoleInSphere(sphereId, userEmail, SphereRole.OWNER);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canRemoveMember(Long sphereId, String requesterEmail) {
        return hasRoleInSphere(sphereId, requesterEmail, SphereRole.OWNER, SphereRole.ADMIN);
    }

    @Override
    public boolean canCreateContent(Long sphereId, String userEmail) {
        // Allow Owner, Admin and Editor to create content (folders, documents)
        return hasRoleInSphere(sphereId, userEmail, SphereRole.OWNER, SphereRole.ADMIN, SphereRole.EDITOR);
    }

    @Override
    public boolean canDeleteContent(Long sphereId, String userEmail) {
        // Allow Owner, Admin and Editor to delete content (folders, documents)
        return hasRoleInSphere(sphereId, userEmail, SphereRole.OWNER, SphereRole.ADMIN, SphereRole.EDITOR);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isMember(Long sphereId, String userEmail) {
        // Check if user is a member with any role
        return hasRoleInSphere(sphereId, userEmail, SphereRole.OWNER, SphereRole.ADMIN, SphereRole.EDITOR, SphereRole.VIEWER);
    }

    private boolean hasRoleInSphere(Long sphereId, String userEmail, SphereRole... allowed) {
        Optional<Sphere> sphereOpt = sphereRepository.findById(sphereId);
        if (sphereOpt.isEmpty()) return false;

        Sphere sphere = sphereOpt.get();

        return sphere.getMembers().stream()
                .filter(m -> m.getUser().getEmail().equalsIgnoreCase(userEmail))
                .map(SphereMember::getRole)
                .anyMatch(role -> {
                    for (SphereRole r : allowed) if (r == role) return true;
                    return false;
                });
    }
}
