package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findAllBySphereId(Long sphereId);
    List<Document> findBySphereIdAndFolderId(Long sphereId, Long folderId);
    List<Document> findBySphereIdAndFolderIsNull(Long sphereId);
    Optional<Document> findByIdAndSphereId(Long id, Long sphereId);
}