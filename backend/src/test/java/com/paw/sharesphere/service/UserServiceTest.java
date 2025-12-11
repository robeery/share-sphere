package com.paw.sharesphere.service;

import com.paw.sharesphere.model.User;
import com.paw.sharesphere.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;


    @Test
    @DisplayName("emailExists: Should return TRUE if user exists in DB")
    void emailExists_ShouldReturnTrue() {

        String email = "existing@test.com";
        when(userRepository.findByEmail(email)).thenReturn(Optional.of(new User()));

        boolean exists = userService.emailExists(email);

        assertTrue(exists, "Should return true when the user is found in the repository");
    }

    @Test
    @DisplayName("emailExists: Should return FALSE if user does not exist in DB")
    void emailExists_ShouldReturnFalse() {
        String email = "nonexistent@test.com";
        when(userRepository.findByEmail(email)).thenReturn(Optional.empty());

        boolean exists = userService.emailExists(email);


        assertFalse(exists, "Should return false when the user is not found in the repository");
    }


    @Test
    @DisplayName("registerUser: Should save user with encoded password")
    void registerUser_ShouldSaveUserWithEncodedPassword() {
        String email = "john@test.com";
        String rawPassword = "password123";
        String firstName = "John";
        String lastName = "Doe";
        String encodedPassword = "encoded_password123";

        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);

        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User savedUser = userService.registerUser(email, rawPassword, firstName, lastName);

        assertNotNull(savedUser, "The saved user should not be null");
        assertEquals(email, savedUser.getEmail());
        assertEquals(firstName, savedUser.getFirstName());
        assertEquals(lastName, savedUser.getLastName());

        assertEquals(encodedPassword, savedUser.getPassword(), "The stored password must be encoded");

        verify(userRepository, times(1)).save(any(User.class));
    }
    @Test
    @DisplayName("registerUser: Should throw exception when email already exists")
    void registerUser_ShouldThrowException_WhenEmailAlreadyExists() {
        String email = "existing@test.com";
        String password = "password123";

        when(userRepository.findByEmail(email)).thenReturn(Optional.of(new User()));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            userService.registerUser(email, password, "John", "Doe");
        });

        assertEquals("User with this email already exists", exception.getMessage());

        verify(userRepository, never()).save(any(User.class));
    }
}