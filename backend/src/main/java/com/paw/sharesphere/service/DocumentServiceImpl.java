package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.DocumentResponseDto;
import com.paw.sharesphere.model.Document;
import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.repository.DocumentRepository;
import com.paw.sharesphere.repository.SphereRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DocumentServiceImpl implements DocumentService {
    private final DocumentRepository documentRepository;
    private final SphereRepository sphereRepository;
    private final S3Client s3Client;

    @Value("${aws.s3.bucket}")
    private String bucket; 

    @Override
    public String uploadDocument(MultipartFile file) {
        // Legacy method - not used for sphere operations
        throw new UnsupportedOperationException("Use uploadDocumentToSphere for sphere-scoped uploads");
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

    @Override
    @Transactional
    public DocumentResponseDto uploadDocumentToSphere(Long sphereId, MultipartFile file, String uploaderEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));

        // check membership/permissions
        boolean member = sphere.getMembers().stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(uploaderEmail));
        if (!member) {
            throw new RuntimeException("User is not a member of the sphere");
        }

        // generate s3 key
        String s3Key = "spheres/" + sphereId + "/" + UUID.randomUUID() + "_" + file.getOriginalFilename();

        try {
            PutObjectRequest putReq = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(s3Key)
                    .contentType(file.getContentType())
                    .contentLength(file.getSize())
                    .build();

            s3Client.putObject(putReq, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

        } catch (S3Exception | IOException e) {
            throw new RuntimeException("Failed to upload file to S3: " + e.getMessage(), e);
        }

        Document doc = new Document();
        doc.setFileName(file.getOriginalFilename());
        doc.setFileType(file.getContentType());
        doc.setSize(file.getSize());
        doc.setS3Key(s3Key);
        doc.setSphere(sphere);

        documentRepository.save(doc);

        return mapToDto(doc);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DocumentResponseDto> listDocuments(Long sphereId, String requesterEmail) {
        // check membership/permissions
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new RuntimeException("Sphere not found"));
        boolean member = sphere.getMembers().stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(requesterEmail));
        if (!member) {
            throw new RuntimeException("User is not a member of the sphere");
        }

        List<Document> docs = documentRepository.findAllBySphereId(sphereId);
        return docs.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public byte[] downloadDocumentFromSphere(Long sphereId, Long documentId, String requesterEmail) {
        Document doc = documentRepository.findByIdAndSphereId(documentId, sphereId)
                .orElseThrow(() -> new RuntimeException("Document not found in sphere"));

        // permission checks
        boolean member = doc.getSphere().getMembers().stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(requesterEmail));
        if (!member) {
            throw new RuntimeException("User is not a member of the sphere");
        }

        // S3 download
        try {
            GetObjectRequest getReq = GetObjectRequest.builder()
                    .bucket(bucket)
                    .key(doc.getS3Key())
                    .build();

            ResponseInputStream<GetObjectResponse> resp = s3Client.getObject(getReq);
            return resp.readAllBytes();
        } catch (S3Exception | IOException e) {
            throw new RuntimeException("Failed to download file from S3: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public void deleteDocumentFromSphere(Long sphereId, Long documentId, String requesterEmail) {
        Document doc = documentRepository.findByIdAndSphereId(documentId, sphereId)
                .orElseThrow(() -> new RuntimeException("Document not found in sphere"));

        // permission checks
        boolean member = doc.getSphere().getMembers().stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(requesterEmail));
        if (!member) {
            throw new RuntimeException("User is not a member of the sphere");
        }

        try {
            DeleteObjectRequest delReq = DeleteObjectRequest.builder()
                    .bucket(bucket)
                    .key(doc.getS3Key())
                    .build();
            s3Client.deleteObject(delReq);
        } catch (S3Exception e) {
            throw new RuntimeException("Failed to delete file from S3: " + e.getMessage(), e);
        }
        documentRepository.delete(doc);
    }

    private DocumentResponseDto mapToDto(Document doc) {
        return new DocumentResponseDto(doc.getId(), doc.getFileName(), doc.getFileType(), doc.getSize());
    }
}
