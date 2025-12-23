package com.paw.sharesphere.controller;

import com.paw.sharesphere.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {
    private final DocumentService documentService;

    // Upload endpoint
    @PostMapping("/upload")
    public ResponseEntity<String> uploadDocument(@RequestParam("file") MultipartFile file) {
        String key = documentService.uploadDocument(file);
        return ResponseEntity.ok(key);
    }

    // Download endpoint
    @GetMapping("/download/{key}")
    public ResponseEntity<byte[]> downloadDocument(@PathVariable String key) {
        byte[] data = documentService.downloadDocument(key);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", key);
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    // Delete endpoint
    @DeleteMapping("/delete/{key}")
    public ResponseEntity<Void> deleteDocument(@PathVariable String key) {
        documentService.deleteDocument(key);
        return ResponseEntity.noContent().build();
    }
}
