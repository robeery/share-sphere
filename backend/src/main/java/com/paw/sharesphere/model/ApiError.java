package com.paw.sharesphere.model;

import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class ApiError {
    private final int status;
    private final String error;
    private final String message;
    private final LocalDateTime timestamp;

    public ApiError(int status, String error, String message) {
        this.status = status;
        this.error = error;
        this.message = message;
        this.timestamp = LocalDateTime.now();
    }

}
