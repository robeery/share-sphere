package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.FolderDto;
import com.paw.sharesphere.dto.FolderResponseDto;
import com.paw.sharesphere.model.Folder;
import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.repository.FolderRepository;
import com.paw.sharesphere.repository.SphereRepository;
import com.paw.sharesphere.repository.UserRepository;
import com.paw.sharesphere.service.impl.FolderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

class FolderServiceImplTest {

    private FolderRepository folderRepository;
    private SphereRepository sphereRepository;
    private UserRepository userRepository;
    private FolderServiceImpl folderService;

    @BeforeEach
    void setUp() {
        folderRepository = Mockito.mock(FolderRepository.class);
        sphereRepository = Mockito.mock(SphereRepository.class);
        userRepository = Mockito.mock(UserRepository.class);
        folderService = new FolderServiceImpl(folderRepository, sphereRepository, userRepository);

        // Mock user repository to return a default user
        User mockUser = new User();
        mockUser.setFirstName("John");
        mockUser.setLastName("Doe");
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(mockUser));
    }

    @Test
    void createRootFolder_success() {
        Sphere sphere = new Sphere();
        sphere.setId(1L);

        when(sphereRepository.findById(1L)).thenReturn(Optional.of(sphere));
        when(folderRepository.existsBySphereIdAndParentIsNullAndName(1L, "root")).thenReturn(false);

        Folder f = new Folder();
        f.setId(10L);
        f.setName("root");
        f.setSphere(sphere);
        f.setCreatedBy("John Doe");
        f.setCreatedAt(LocalDateTime.now());

        when(folderRepository.save(org.mockito.Mockito.any(Folder.class))).thenReturn(f);

        FolderResponseDto res = folderService.createFolder(1L, new FolderDto("root", null), "user@example.com");

        assertNotNull(res);
        assertEquals(10L, res.id());
        assertEquals("root", res.name());
        assertNull(res.parentId());
        assertEquals(1L, res.sphereId());
        assertEquals("John Doe", res.createdBy());
    }

    @Test
    void createFolder_parentNotInSphere_fails() {
        Sphere sphere = new Sphere(); sphere.setId(1L);
        when(sphereRepository.findById(1L)).thenReturn(Optional.of(sphere));
        when(folderRepository.findByIdAndSphereId(2L, 1L)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () ->
                folderService.createFolder(1L, new FolderDto("child", 2L), "u@e.com")
        );
        assertTrue(ex.getMessage().contains("Parent folder not found"));
    }

    @Test
    void createFolder_duplicateName_fails() {
        Sphere sphere = new Sphere(); sphere.setId(1L);
        when(sphereRepository.findById(1L)).thenReturn(Optional.of(sphere));
        when(folderRepository.existsBySphereIdAndParentIsNullAndName(1L, "dup")).thenReturn(true);

        RuntimeException ex = assertThrows(RuntimeException.class, () ->
                folderService.createFolder(1L, new FolderDto("dup", null), "u@e.com")
        );

        assertTrue(ex.getMessage().toLowerCase().contains("already exists"));
    }

    @Test
    void createFolder_sphereNotFound_fails() {
        when(sphereRepository.findById(anyLong())).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () ->
                folderService.createFolder(99L, new FolderDto("f", null), "u@e.com")
        );
        assertTrue(ex.getMessage().contains("Sphere not found"));
    }
}
