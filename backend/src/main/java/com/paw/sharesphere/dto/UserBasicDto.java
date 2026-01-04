package com.paw.sharesphere.dto;

public record UserBasicDto(
        Long id,
        String email,
        String firstName,
        String lastName
) {}

