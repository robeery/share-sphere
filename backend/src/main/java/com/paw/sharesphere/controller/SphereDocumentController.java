package com.paw.sharesphere.controller;

import com.paw.sharesphere.dto.DocumentResponseDto;
import com.paw.sharesphere.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/spheres/{sphereId}/documents")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class SphereDocumentController {
    private final DocumentService documentService;

    @PostMapping
    public ResponseEntity<DocumentResponseDto> uploadToSphere(@PathVariable Long sphereId,
                                                              @RequestParam("file") MultipartFile file,
                                                              Authentication authentication) {
        DocumentResponseDto dto = documentService.uploadDocumentToSphere(sphereId, file, authentication.getName());
        return ResponseEntity.ok(dto);
    }

    @GetMapping
    public ResponseEntity<List<DocumentResponseDto>> listSphereDocuments(@PathVariable Long sphereId,
                                                                          Authentication authentication) {
        List<DocumentResponseDto> docs = documentService.listDocuments(sphereId, authentication.getName());
        return ResponseEntity.ok(docs);
    }

    @GetMapping("/{documentId}/download")
    public ResponseEntity<byte[]> download(@PathVariable Long sphereId,
                                           @PathVariable Long documentId,
                                           Authentication authentication) {
        byte[] data = documentService.downloadDocumentFromSphere(sphereId, documentId, authentication.getName());
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", "file");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> delete(@PathVariable Long sphereId,
                                       @PathVariable Long documentId,
                                       Authentication authentication) {
        documentService.deleteDocumentFromSphere(sphereId, documentId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}