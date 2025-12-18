package com.paw.sharesphere.config;

import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.SphereMember;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.model.enums.SphereRole;
import com.paw.sharesphere.repository.SphereMemberRepository;
import com.paw.sharesphere.repository.SphereRepository;
import com.paw.sharesphere.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SphereRepository sphereRepository;
    private final SphereMemberRepository sphereMemberRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Rulăm doar dacă baza e goală
        if (userRepository.count() == 0) {
            System.out.println("🌱 SEEDING DATABASE...");

            // 1. Create Users (FĂRĂ etichete gen 'email:')
            User admin = createUser("admin@share.com", "Admin", "Boss", "password123");
            User robert = createUser("robert@share.com", "Robert", "C", "password123");
            User elena = createUser("elena@share.com", "Elena", "Popa", "password123");

            // 2. Create Spheres

            // Sphere 1
            createSphereWithMembers("Firma X", "Corporate documents", robert, SphereRole.OWNER);
            addMemberToSphere("Firma X", elena, SphereRole.VIEWER);

            // Sphere 2
            createSphereWithMembers("Familie", "Photos", robert, SphereRole.OWNER);

            // Sphere 3
            createSphereWithMembers("Proiect Scoala", "PAW 2025", elena, SphereRole.OWNER);
            addMemberToSphere("Proiect Scoala", robert, SphereRole.ADMIN);
            addMemberToSphere("Proiect Scoala", admin, SphereRole.VIEWER);

            System.out.println("✅ DATABASE SEEDED!");
        }
    }

    // --- Helper Methods ---

    private User createUser(String email, String firstName, String lastName, String rawPassword) {
        User user = User.builder()
                .email(email)
                .firstName(firstName)
                .lastName(lastName)
                .password(passwordEncoder.encode(rawPassword))
                .build();
        return userRepository.save(user);
    }

    private void createSphereWithMembers(String name, String description, User owner, SphereRole role) {
        Sphere sphere = Sphere.builder()
                .name(name)
                .description(description)
                .createdAt(LocalDateTime.now())
                .build();
        sphere = sphereRepository.save(sphere);

        SphereMember membership = SphereMember.builder()
                .sphere(sphere)
                .user(owner)
                .role(role)
                .build();
        sphereMemberRepository.save(membership);
    }

    private void addMemberToSphere(String sphereName, User user, SphereRole role) {
        Sphere sphere = sphereRepository.findAll().stream()
                .filter(s -> s.getName().equals(sphereName))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Sphere not found: " + sphereName));

        SphereMember membership = SphereMember.builder()
                .sphere(sphere)
                .user(user)
                .role(role)
                .build();
        sphereMemberRepository.save(membership);
    }
}