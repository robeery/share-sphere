package com.paw.sharesphere.repository;// SphereRepository.java
import com.paw.sharesphere.model.Sphere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SphereRepository extends JpaRepository<Sphere, Long> {
}