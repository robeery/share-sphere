package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.ActivityLogDto;
import com.paw.sharesphere.dto.ActivityLogPageDto;
import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.model.enums.ActivityType;
import org.springframework.data.domain.Pageable;

public interface ActivityLogService {

    /**
     * Log an activity in a sphere
     */
    void logActivity(
            Sphere sphere,
            User user,
            ActivityType activityType,
            String description,
            String entityType,
            Long entityId,
            String entityName
    );

    /**
     * Get activity logs for a sphere with pagination
     */
    ActivityLogPageDto getSphereActivityLogs(Long sphereId, Pageable pageable);
}

