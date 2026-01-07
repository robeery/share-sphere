package com.paw.sharesphere.controller;

import com.paw.sharesphere.dto.DocumentResponseDto;
import com.paw.sharesphere.model.Document;
import com.paw.sharesphere.repository.DocumentRepository;
import com.paw.sharesphere.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/spheres/{sphereId}/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;
    private final DocumentRepository documentRepository;

    // --- Ticket #34: Upload File ---
    // POST /api/spheres/{sphereId}/documents
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponseDto> uploadDocument(
            @PathVariable Long sphereId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folderId", required = false) Long folderId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(documentService.uploadDocumentToSphere(sphereId, file, folderId, email));
    }

    // --- Ticket #37: List Files ---
    // GET /api/spheres/{sphereId}/documents
    @GetMapping
    public ResponseEntity<List<DocumentResponseDto>> listDocuments(
            @PathVariable Long sphereId,
            @RequestParam(value = "folderId", required = false) Long folderId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(documentService.listDocuments(sphereId, folderId, email));
    }

    // --- Ticket #36: Download File ---
    // GET /api/spheres/{sphereId}/documents/{documentId}/download
    @GetMapping("/{documentId}/download")
    public ResponseEntity<Resource> downloadDocument(
            @PathVariable Long sphereId,
            @PathVariable Long documentId,
            Authentication authentication
    ) {
        String email = authentication.getName();

        // Get the document to retrieve the filename
        Document document = documentRepository.findByIdAndSphereId(documentId, sphereId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        byte[] data = documentService.downloadDocumentFromSphere(sphereId, documentId, email);
        ByteArrayResource resource = new ByteArrayResource(data);

        // Encode filename to handle special characters
        String encodedFilename = URLEncoder.encode(document.getFileName(), StandardCharsets.UTF_8)
                .replaceAll("\\+", "%20");

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename*=UTF-8''" + encodedFilename)
                .body(resource);
    }

    // --- Ticket #38: Delete File ---
    // DELETE /api/spheres/{sphereId}/documents/{documentId}
    @DeleteMapping("/{documentId}")
    @PreAuthorize("@permissionService.canDeleteContent(#sphereId, authentication.name)")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable Long sphereId,
            @PathVariable Long documentId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        documentService.deleteDocumentFromSphere(sphereId, documentId, email);
        return ResponseEntity.noContent().build();
    }
}