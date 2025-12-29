package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.SphereInvitation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SphereInvitationRepository extends JpaRepository<SphereInvitation, Long> {
    List<SphereInvitation> findAllByEmail(String email);
}