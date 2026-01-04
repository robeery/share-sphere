package com.paw.sharesphere.service.impl;

import com.paw.sharesphere.dto.ActivityLogDto;
import com.paw.sharesphere.dto.ActivityLogPageDto;
import com.paw.sharesphere.dto.UserBasicDto;
import com.paw.sharesphere.model.ActivityLog;
import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.model.enums.ActivityType;
import com.paw.sharesphere.repository.ActivityLogRepository;
import com.paw.sharesphere.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActivityLogServiceImpl implements ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    @Override
    @Transactional
    public void logActivity(
            Sphere sphere,
            User user,
            ActivityType activityType,
            String description,
            String entityType,
            Long entityId,
            String entityName
    ) {
        try {
            ActivityLog activityLog = ActivityLog.builder()
                    .sphere(sphere)
                    .user(user)
                    .activityType(activityType)
                    .description(description)
                    .entityType(entityType)
                    .entityId(entityId)
                    .entityName(entityName)
                    .build();

            activityLogRepository.save(activityLog);
            log.info("Activity logged: {} in sphere {} by user {}",
                    activityType, sphere.getId(), user != null ? user.getEmail() : "system");
        } catch (Exception e) {
            log.error("Failed to log activity: {} in sphere {}", activityType, sphere.getId(), e);
            // Don't throw exception - logging should not break the main flow
        }
    }

    @Override
    @Transactional(readOnly = true)
    public ActivityLogPageDto getSphereActivityLogs(Long sphereId, Pageable pageable) {
        Page<ActivityLog> page = activityLogRepository.findBySphereIdOrderByCreatedAtDesc(sphereId, pageable);

        List<ActivityLogDto> activities = page.getContent().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return new ActivityLogPageDto(
                activities,
                page.getNumber(),
                page.getTotalPages(),
                page.getTotalElements(),
                page.hasNext(),
                page.hasPrevious()
        );
    }

    private ActivityLogDto mapToDto(ActivityLog log) {
        UserBasicDto userDto = null;
        if (log.getUser() != null) {
            User user = log.getUser();
            userDto = new UserBasicDto(
                    user.getId(),
                    user.getEmail(),
                    user.getFirstName(),
                    user.getLastName()
            );
        }

        return new ActivityLogDto(
                log.getId(),
                log.getActivityType(),
                log.getDescription(),
                log.getEntityType(),
                log.getEntityId(),
                log.getEntityName(),
                userDto,
                log.getCreatedAt()
        );
    }
}

