package com.paw.sharesphere.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DocumentServiceImpl implements DocumentService {
    @Override
    public String uploadDocument(MultipartFile file) {
        // TODO: Implement S3 upload logic
        throw new UnsupportedOperationException("S3 upload not implemented");
    }

    @Override
    public byte[] downloadDocument(String key) {
        // TODO: Implement S3 download logic
        throw new UnsupportedOperationException("S3 download not implemented");
    }

    @Override
    public void deleteDocument(String key) {
        // TODO: Implement S3 delete logic
        throw new UnsupportedOperationException("S3 delete not implemented");
    }
}
