package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.Folder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FolderRepository extends JpaRepository<Folder, Long> {

    boolean existsBySphereIdAndParentIdAndName(Long sphereId, Long parentId, String name);

    boolean existsBySphereIdAndParentIsNullAndName(Long sphereId, String name);

    Optional<Folder> findByIdAndSphereId(Long id, Long sphereId);

    List<Folder> findBySphereIdAndParentIsNull(Long sphereId);

    List<Folder> findBySphereIdAndParentId(Long sphereId, Long parentId);
}
