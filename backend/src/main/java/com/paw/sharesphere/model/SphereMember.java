package com.paw.sharesphere.model;

import com.paw.sharesphere.model.enums.SphereRole;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "sphere_members", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "sphere_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SphereMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sphere_id", nullable = false)
    @ToString.Exclude
    private Sphere sphere;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SphereRole role;

    private LocalDateTime joinedAt;

    @PrePersist
    protected void onCreate() {
        this.joinedAt = LocalDateTime.now();
    }
}