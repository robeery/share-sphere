package com.paw.sharesphere.security;

import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.SphereMember;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.model.enums.SphereRole;
import com.paw.sharesphere.repository.SphereRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.HashSet;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;

class PermissionServiceImplTest {

    private SphereRepository sphereRepository;
    private PermissionServiceImpl permissionService;

    @BeforeEach
    void setUp() {
        sphereRepository = Mockito.mock(SphereRepository.class);
        permissionService = new PermissionServiceImpl(sphereRepository);
    }

    @Test
    void canInvite_ownerAndAdminAllowed() {
        Sphere sphere = new Sphere();
        sphere.setMembers(new HashSet<>());

        User owner = new User(); owner.setEmail("owner@example.com");
        SphereMember ownerMember = new SphereMember(); ownerMember.setUser(owner); ownerMember.setRole(SphereRole.OWNER);

        User admin = new User(); admin.setEmail("admin@example.com");
        SphereMember adminMember = new SphereMember(); adminMember.setUser(admin); adminMember.setRole(SphereRole.ADMIN);

        sphere.getMembers().add(ownerMember);
        sphere.getMembers().add(adminMember);

        when(sphereRepository.findById(anyLong())).thenReturn(Optional.of(sphere));

        assertTrue(permissionService.canInvite(1L, "owner@example.com"));
        assertTrue(permissionService.canInvite(1L, "admin@example.com"));
    }

    @Test
    void canInvite_viewerNotAllowed() {
        Sphere sphere = new Sphere();
        sphere.setMembers(new HashSet<>());

        User viewer = new User(); viewer.setEmail("view@example.com");
        SphereMember viewerMember = new SphereMember(); viewerMember.setUser(viewer); viewerMember.setRole(SphereRole.VIEWER);

        sphere.getMembers().add(viewerMember);

        when(sphereRepository.findById(anyLong())).thenReturn(Optional.of(sphere));

        assertFalse(permissionService.canInvite(1L, "view@example.com"));
        assertFalse(permissionService.canInvite(1L, "notfound@example.com"));
    }

    @Test
    void isOwner_checksOwnerCorrectly() {
        Sphere sphere = new Sphere();
        sphere.setMembers(new HashSet<>());

        User owner = new User(); owner.setEmail("o@e.com");
        SphereMember ownerMember = new SphereMember(); ownerMember.setUser(owner); ownerMember.setRole(SphereRole.OWNER);
        sphere.getMembers().add(ownerMember);

        when(sphereRepository.findById(anyLong())).thenReturn(Optional.of(sphere));

        assertTrue(permissionService.isOwner(5L, "o@e.com"));
        assertFalse(permissionService.isOwner(5L, "someoneelse@e.com"));
    }

    @Test
    void canCreateContent_editorAllowed() {
        Sphere sphere = new Sphere();
        sphere.setMembers(new HashSet<>());

        User editor = new User(); editor.setEmail("ed@e.com");
        SphereMember editorMember = new SphereMember(); editorMember.setUser(editor); editorMember.setRole(SphereRole.EDITOR);
        sphere.getMembers().add(editorMember);

        when(sphereRepository.findById(anyLong())).thenReturn(Optional.of(sphere));

        assertTrue(permissionService.canCreateContent(3L, "ed@e.com"));
        assertFalse(permissionService.canCreateContent(3L, "someone@e.com"));
    }

    @Test
    void nonExistingSphere_returnsFalse() {
        when(sphereRepository.findById(anyLong())).thenReturn(Optional.empty());

        assertFalse(permissionService.canInvite(99L, "a@b.com"));
        assertFalse(permissionService.isOwner(99L, "a@b.com"));
        assertFalse(permissionService.canCreateContent(99L, "a@b.com"));
    }
}
