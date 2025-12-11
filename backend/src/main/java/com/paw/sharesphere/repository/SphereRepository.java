package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.Sphere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SphereRepository extends JpaRepository<Sphere, Long> {

    @Query("SELECT s FROM Sphere s JOIN s.members m WHERE m.user.email = :email")
    List<Sphere> findAllByUserEmail(@Param("email") String email);
}