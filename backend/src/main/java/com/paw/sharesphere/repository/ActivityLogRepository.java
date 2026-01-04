package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.ActivityLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    Page<ActivityLog> findBySphereIdOrderByCreatedAtDesc(Long sphereId, Pageable pageable);

}

