package com.paw.sharesphere.controller;

import com.paw.sharesphere.model.User;
import com.paw.sharesphere.repository.UserRepository;
import com.paw.sharesphere.security.JwtUtils;
import com.paw.sharesphere.service.TwoFactorService; // <--- Importă serviciul creat anterior
import com.paw.sharesphere.service.UserService;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    // --- DEPENDENȚĂ NOUĂ ---
    @Autowired
    private TwoFactorService twoFactorService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));


        if (Boolean.TRUE.equals(user.getMfaEnabled())) {
            if (loginRequest.getCode() == null || loginRequest.getCode().isEmpty()) {

                return ResponseEntity.status(HttpStatus.ACCEPTED)
                        .body(Collections.singletonMap("message", "2FA Required"));
            }

            boolean isCodeValid = twoFactorService.isOtpValid(user.getMfaSecret(), loginRequest.getCode());

            if (!isCodeValid) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Collections.singletonMap("error", "Invalid 2FA Code"));
            }

        }


        String jwtToken = jwtUtils.generateToken(userDetails);

        return ResponseEntity.ok(new JwtResponse(
                jwtToken,
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                Boolean.TRUE.equals(user.getMfaEnabled())
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest registerRequest) {
        if (userService.emailExists(registerRequest.getEmail())) {
            return ResponseEntity.badRequest().body("Email already in use");
        }
        userService.registerUser(
                registerRequest.getEmail(),
                registerRequest.getPassword(),
                registerRequest.getFirstName(),
                registerRequest.getLastName()
        );
        return ResponseEntity.ok(Collections.singletonMap("message", "Registration successful"));
    }

    @PostMapping("/2fa/setup")
    public ResponseEntity<?> setup2fa(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String secret = twoFactorService.generateNewSecret();

        user.setMfaSecret(secret);
        user.setMfaEnabled(false);
        userRepository.save(user);

        String qrCodeImageUri = twoFactorService.generateQrCodeImageUri(secret);

        Map<String, String> response = new HashMap<>();
        response.put("secret", secret);
        response.put("qrCodeImage", qrCodeImageUri);

        return ResponseEntity.ok(response);
    }

    // --- 2FA: STEP 2 - VERIFY (Activează 2FA) ---
    @PostMapping("/2fa/verify")
    public ResponseEntity<?> verify2fa(@RequestBody Verify2faRequest verifyRequest, Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean isCodeValid = twoFactorService.isOtpValid(user.getMfaSecret(), verifyRequest.getCode());

        if (isCodeValid) {
            user.setMfaEnabled(true);
            userRepository.save(user);
            return ResponseEntity.ok(Collections.singletonMap("message", "2FA Activated Successfully"));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Collections.singletonMap("error", "Invalid 2FA Code"));
        }
    }
}


@Data
class LoginRequest {
    private String email;
    private String password;
    private String code;
}

@Data
class RegisterRequest {
    private String email;
    private String password;
    private String firstName;
    private String lastName;
}

@Data
class Verify2faRequest {
    private String code;
}

@Data
class JwtResponse {
    private String token;
    private String type = "Bearer";
    private String email;
    private String firstName;
    private String lastName;
    private boolean mfaEnabled;

    public JwtResponse(String token, String email, String firstName, String lastName, boolean mfaEnabled) {
        this.token = token;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.mfaEnabled = mfaEnabled;
    }
}