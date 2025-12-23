package com.paw.sharesphere.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Configuration
@ConditionalOnProperty(name = "aws.s3.enabled", havingValue = "true")
public class AwsS3Config {

    @Value("${aws.s3.region}")
    private String region;

    @Value("${aws.credentials.file}")
    private String credentialsFile;

    @Bean
    public S3Client s3Client() {
        String[] creds = readCredentialsFromFile(credentialsFile);
        AwsBasicCredentials awsCreds = AwsBasicCredentials.create(creds[0], creds[1]);
        return S3Client.builder()
                .region(Region.of(region))
                .credentialsProvider(StaticCredentialsProvider.create(awsCreds))
                .build();
    }

    private String[] readCredentialsFromFile(String file) {
        Path p = Paths.get(file);
        try {
            List<String> lines;
            if (Files.exists(p)) {
                lines = Files.readAllLines(p);
            } else {
                ClassPathResource res = new ClassPathResource(file);
                if (res.exists()) {
                    try (InputStream is = res.getInputStream();
                         BufferedReader br = new BufferedReader(new InputStreamReader(is))) {
                        lines = br.lines().collect(Collectors.toList());
                    }
                } else {
                    throw new RuntimeException("Credentials file not found: " + file);
                }
            }

            Map<String, String> map = new HashMap<>();
            for (String raw : lines) {
                if (raw == null) continue;
                String line = raw.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                if (line.contains("=")) {
                    String[] parts = line.split("=", 2);
                    map.put(parts[0].trim(), parts[1].trim());
                } else {
                    map.putIfAbsent("line0", line);
                    if (map.get("line1") == null && !map.get("line0").equals(line)) {
                        map.put("line1", line);
                    }
                }
            }

            String accessKey = map.getOrDefault("accessKeyId", map.getOrDefault("aws_access_key_id", map.get("line0")));
            String secretKey = map.getOrDefault("secretAccessKey", map.getOrDefault("aws_secret_access_key", map.get("line1")));

            if (accessKey == null || secretKey == null) {
                throw new RuntimeException("Could not parse AWS credentials from file: " + file);
            }

            return new String[]{accessKey, secretKey};
        } catch (IOException e) {
            throw new RuntimeException("Failed to read credentials file: " + file, e);
        }
    }
}
