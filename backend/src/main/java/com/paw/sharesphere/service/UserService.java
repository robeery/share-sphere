package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.UserDto;
import com.paw.sharesphere.exception.BadRequestException;
import com.paw.sharesphere.model.Sphere;
import com.paw.sharesphere.model.SphereInvitation;
import com.paw.sharesphere.model.SphereMember;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.model.enums.SphereRole;
import com.paw.sharesphere.repository.SphereInvitationRepository;
import com.paw.sharesphere.repository.SphereRepository;
import com.paw.sharesphere.repository.SphereMemberRepository;
import com.paw.sharesphere.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SphereInvitationRepository invitationRepository;
    private final SphereMemberRepository sphereMemberRepository;
    private final SphereRepository sphereRepository;

    public boolean emailExists(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    @Transactional
    public User registerUser(String email, String password, String firstName, String lastName) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw new BadRequestException("User with this email already exists");
        }

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setFirstName(firstName);
        user.setLastName(lastName);

        User savedUser = userRepository.save(user);

        List<SphereInvitation> pendingInvitations = invitationRepository.findAllByEmail(email);

        if (!pendingInvitations.isEmpty()) {
            System.out.println("🎉 Found " + pendingInvitations.size() + " pending invitations for: " + email);

            for (SphereInvitation invitation : pendingInvitations) {
                SphereMember newMember = SphereMember.builder()
                        .user(savedUser)
                        .sphere(invitation.getSphere())
                        .role(SphereRole.VIEWER)
                        .build();

                sphereMemberRepository.save(newMember);
                invitationRepository.delete(invitation);
            }
        }

        return savedUser;
    }

    @Transactional(readOnly = true)
    public List<UserDto> searchUsers(String query) {
        List<User> users = userRepository.searchUsers(query);
        return users.stream()
                .map(u -> new UserDto(u.getId(), u.getEmail(), u.getFirstName(), u.getLastName()))
                .toList();
    }

    @Transactional(readOnly = true)
    public UserDto getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return new UserDto(user.getId(), user.getEmail(), user.getFirstName(), user.getLastName());
    }

    @Transactional
    public void addUserToSphere(Long sphereId, Long userId, String requesterEmail) {
        Sphere sphere = sphereRepository.findById(sphereId)
                .orElseThrow(() -> new BadRequestException("Sphere not found"));

        User requester = userRepository.findByEmail(requesterEmail)
                .orElseThrow(() -> new BadRequestException("Requester not found"));

        SphereMember requesterMembership = sphere.getMembers().stream()
                .filter(m -> m.getUser().getId().equals(requester.getId()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("You are not a member of this sphere"));

        if (requesterMembership.getRole() != SphereRole.OWNER &&
            requesterMembership.getRole() != SphereRole.ADMIN) {
            throw new BadRequestException("Only Owners and Admins can add members");
        }

        User userToAdd = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User to add not found"));

        boolean alreadyMember = sphere.getMembers().stream()
                .anyMatch(m -> m.getUser().getId().equals(userId));

        if (alreadyMember) {
            throw new BadRequestException("User is already a member of this sphere");
        }

        SphereMember newMembership = SphereMember.builder()
                .sphere(sphere)
                .user(userToAdd)
                .role(SphereRole.EDITOR)
                .build();

        sphereMemberRepository.save(newMembership);
    }
}

