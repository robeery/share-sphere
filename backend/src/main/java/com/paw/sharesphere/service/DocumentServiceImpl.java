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
import org.springframework.lang.Nullable;
import java.io.IOException;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DocumentServiceImpl implements DocumentService {
    private final DocumentRepository documentRepository;
    private final SphereRepository sphereRepository;
    
    @Nullable
    private final S3Client s3Client;

    @Value("${aws.s3.bucket}")
    private String bucket; 

    @Value("${aws.s3.enabled:true}")
    private boolean s3Enabled;

    @Value("${aws.s3.local-storage.path:uploads}")
    private String localStoragePath; 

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

        // generate s3 key / storage path
        String generatedFileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        String s3Key = "spheres/" + sphereId + "/" + generatedFileName;

        if (s3Enabled) {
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
        } else {
            // write to local filesystem
            try {
                Path dir = Paths.get(localStoragePath, "spheres", String.valueOf(sphereId));
                Files.createDirectories(dir);
                Path dest = dir.resolve(generatedFileName);
                Files.copy(file.getInputStream(), dest);
                // store relative path as key
                s3Key = Paths.get("spheres", String.valueOf(sphereId), dest.getFileName().toString()).toString().replace("\\", "/");
            } catch (IOException e) {
                throw new RuntimeException("Failed to save file locally: " + e.getMessage(), e);
            }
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

        if (s3Enabled) {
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
        } else {
            // local filesystem read
            try {
                Path p = Paths.get(localStoragePath, doc.getS3Key().split("/"));
                if (!Files.exists(p)) {
                    throw new RuntimeException("Local file not found: " + p);
                }
                return Files.readAllBytes(p);
            } catch (IOException e) {
                throw new RuntimeException("Failed to read local file: " + e.getMessage(), e);
            }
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

        if (s3Enabled) {
            try {
                DeleteObjectRequest delReq = DeleteObjectRequest.builder()
                        .bucket(bucket)
                        .key(doc.getS3Key())
                        .build();
                s3Client.deleteObject(delReq);
            } catch (S3Exception e) {
                throw new RuntimeException("Failed to delete file from S3: " + e.getMessage(), e);
            }
        } else {
            try {
                Path p = Paths.get(localStoragePath, doc.getS3Key().split("/"));
                Files.deleteIfExists(p);
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete local file: " + e.getMessage(), e);
            }
        }
        documentRepository.delete(doc);
    }

    private DocumentResponseDto mapToDto(Document doc) {
        return new DocumentResponseDto(
                doc.getId(),
                doc.getFileName(),
                doc.getFileType(),
                doc.getSize(),
                "System", // TODO: Add uploadedBy field to Document model
                doc.getCreatedAt(),
                doc.getCreatedAt() // Using createdAt as lastModifiedAt for now
        );
    }
}
