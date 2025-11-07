package com.paw.sharesphere.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "spheres")
public class Sphere {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;
}