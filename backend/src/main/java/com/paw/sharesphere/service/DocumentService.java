package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.DocumentResponseDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface DocumentService {
    // legacy generic methods (kept for compatibility)
    String uploadDocument(MultipartFile file);
    byte[] downloadDocument(String key);
    void deleteDocument(String key);

    // sphere-scoped operations
    DocumentResponseDto uploadDocumentToSphere(Long sphereId, MultipartFile file, Long folderId, String uploaderEmail);
    List<DocumentResponseDto> listDocuments(Long sphereId, Long folderId, String requesterEmail);
    byte[] downloadDocumentFromSphere(Long sphereId, Long documentId, String requesterEmail);
    void deleteDocumentFromSphere(Long sphereId, Long documentId, String requesterEmail);
}
