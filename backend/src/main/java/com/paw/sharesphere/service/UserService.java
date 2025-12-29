package com.paw.sharesphere.service;

import com.paw.sharesphere.model.SphereInvitation;
import com.paw.sharesphere.model.SphereMember;
import com.paw.sharesphere.model.User;
import com.paw.sharesphere.model.enums.SphereRole;
import com.paw.sharesphere.repository.SphereInvitationRepository;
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

    public boolean emailExists(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    @Transactional
    public User registerUser(String email, String password, String firstName, String lastName) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("User with this email already exists");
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
}