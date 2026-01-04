package com.paw.sharesphere.dto;

import com.paw.sharesphere.model.enums.SphereRole;
import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleDto(
        @NotNull(message = "Role is required")
        SphereRole role
) {}

