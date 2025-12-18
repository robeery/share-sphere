package com.paw.sharesphere.service;

import org.springframework.web.multipart.MultipartFile;

public interface DocumentService {
    String uploadDocument(MultipartFile file);
    byte[] downloadDocument(String key);
    void deleteDocument(String key);
}
