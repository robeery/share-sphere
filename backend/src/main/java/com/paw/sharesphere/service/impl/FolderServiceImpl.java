package com.paw.sharesphere.service.impl;

import com.paw.sharesphere.dto.FolderDto;
import com.paw.sharesphere.dto.FolderResponseDto;
import com.paw.sharesphere.model.Folder;
import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.repository.FolderRepository;
import com.paw.sharesphere.repository.SphereRepository;
import com.paw.sharesphere.repository.UserRepository;
import com.paw.sharesphere.service.FolderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FolderServiceImpl implements FolderService {

    private final FolderRepository folderRepository;
    private final SphereRepository sphereRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public FolderResponseDto createFolder(Long sphereId, FolderDto dto, String creatorEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        Long parentId = dto.parentFolderId();
        Folder parent = null;

        if (parentId != null) {
            parent = folderRepository.findByIdAndSphereId(parentId, sphereId)
                    .orElseThrow(() -> new RuntimeException("Parent folder not found in this sphere"));
        }

        // Check for duplicate name in same parent
        boolean exists;
        if (parent == null) {
            exists = folderRepository.existsBySphereIdAndParentIsNullAndName(sphereId, dto.name());
        } else {
            exists = folderRepository.existsBySphereIdAndParentIdAndName(sphereId, parent.getId(), dto.name());
        }

        if (exists) {
            throw new RuntimeException("A folder with this name already exists in the target location");
        }

        // Get creator details
        User creator = userRepository.findByEmail(creatorEmail)
                .orElse(null);
        String creatorName = creator != null
                ? creator.getFirstName() + " " + creator.getLastName()
                : creatorEmail;

        Folder folder = Folder.builder()
                .name(dto.name())
                .sphere(sphere)
                .parent(parent)
                .createdBy(creatorName)
                .createdAt(LocalDateTime.now())
                .build();

        folder = folderRepository.save(folder);

        return new FolderResponseDto(
                folder.getId(),
                folder.getName(),
                folder.getParent() != null ? folder.getParent().getId() : null,
                folder.getSphere().getId(),
                folder.getCreatedBy(),
                folder.getCreatedAt()
        );
    }

    @Override
    public List<FolderResponseDto> getFolders(Long sphereId, Long parentId) {
        List<Folder> folders;

        if (parentId == null) {
            // Get root folders (folders without parent)
            folders = folderRepository.findBySphereIdAndParentIsNull(sphereId);
        } else {
            // Get subfolders of the specified parent
            folders = folderRepository.findBySphereIdAndParentId(sphereId, parentId);
        }

        return folders.stream()
                .map(folder -> new FolderResponseDto(
                        folder.getId(),
                        folder.getName(),
                        folder.getParent() != null ? folder.getParent().getId() : null,
                        folder.getSphere().getId(),
                        folder.getCreatedBy(),
                        folder.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteFolder(Long sphereId, Long folderId, String requesterEmail) {
        // Verify folder exists and belongs to the sphere
        Folder folder = folderRepository.findByIdAndSphereId(folderId, sphereId)
                .orElseThrow(() -> new RuntimeException("Folder not found in this sphere"));

        // Check if user is a member of the sphere
        Sphere sphere = folder.getSphere();
        boolean member = sphere.getMembers().stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(requesterEmail));
        if (!member) {
            throw new RuntimeException("User is not a member of the sphere");
        }

        // Delete the folder (cascade will handle subfolders and documents)
        folderRepository.delete(folder);
    }
}
