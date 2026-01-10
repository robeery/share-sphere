package com.paw.sharesphere.controller;

import com.paw.sharesphere.dto.UserDto;
import com.paw.sharesphere.dto.UserStatsDTO;
import com.paw.sharesphere.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class UserController {

    private final UserService userService;

    @GetMapping("/search")
    public ResponseEntity<List<UserDto>> searchUsers(@RequestParam String query) {
        return ResponseEntity.ok(userService.searchUsers(query));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PostMapping("/spheres/{sphereId}/members")
    public ResponseEntity<Void> addUserToSphere(
            @PathVariable Long sphereId,
            @RequestParam Long userId,
            Authentication authentication
    ) {
        userService.addUserToSphere(sphereId, userId, authentication.getName());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<UserStatsDTO> getUserStats(Authentication authentication) {
        UserStatsDTO stats = userService.getUserStats(authentication.getName());
        return ResponseEntity.ok(stats);
    }
}

