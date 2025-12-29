package com.paw.sharesphere.service;

import com.paw.sharesphere.model.User;
import com.paw.sharesphere.repository.SphereInvitationRepository;
import com.paw.sharesphere.repository.SphereMemberRepository;
import com.paw.sharesphere.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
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

    // --- DEPENDENȚE NOI (Trebuie mock-uite ca să nu dea NullPointer) ---
    @Mock
    private SphereInvitationRepository invitationRepository;

    @Mock
    private SphereMemberRepository sphereMemberRepository;

    @InjectMocks
    private UserService userService;

    // --- TEST 1: emailExists ---

    @Test
    @DisplayName("emailExists: Should return TRUE if user exists in DB")
    void emailExists_ShouldReturnTrue() {
        // Arrange
        String email = "existing@test.com";
        when(userRepository.findByEmail(email)).thenReturn(Optional.of(new User()));

        // Act
        boolean exists = userService.emailExists(email);

        // Assert
        assertTrue(exists, "Should return true when the user is found in the repository");
    }

    @Test
    @DisplayName("emailExists: Should return FALSE if user does not exist in DB")
    void emailExists_ShouldReturnFalse() {
        // Arrange
        String email = "nonexistent@test.com";
        when(userRepository.findByEmail(email)).thenReturn(Optional.empty());

        // Act
        boolean exists = userService.emailExists(email);

        // Assert
        assertFalse(exists, "Should return false when the user is not found in the repository");
    }

    // --- TEST 2: registerUser ---

    @Test
    @DisplayName("registerUser: Should save user with encoded password")
    void registerUser_ShouldSaveUserWithEncodedPassword() {
        // 1. Arrange
        String email = "john@test.com";
        String rawPassword = "password123";
        String firstName = "John";
        String lastName = "Doe";
        String encodedPassword = "encoded_password123";

        // Mock password encoding
        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);

        // Mock repository save (return the object passed to it)
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // CRITIC: Simulăm că NU există invitații pentru acest user, ca să nu intre în bucla de invitații
        // Fără linia asta (sau doar cu @Mock), metoda returnează o listă goală implicit, ceea ce e ok,
        // dar trebuie să avem variabila 'invitationRepository' definită sus cu @Mock.
        when(invitationRepository.findAllByEmail(email)).thenReturn(Collections.emptyList());

        // 2. Act
        User savedUser = userService.registerUser(email, rawPassword, firstName, lastName);

        // 3. Assert
        assertNotNull(savedUser, "The saved user should not be null");
        assertEquals(email, savedUser.getEmail());
        assertEquals(firstName, savedUser.getFirstName());
        assertEquals(lastName, savedUser.getLastName());

        // Verify that the password stored is the encoded one
        assertEquals(encodedPassword, savedUser.getPassword(), "The stored password must be encoded");

        // Verify repository interaction
        verify(userRepository, times(1)).save(any(User.class));
    }
}