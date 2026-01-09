package com.paw.sharesphere.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendInvitationEmail(String toEmail, String sphereName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("You're invited to ShareSphere!");
        message.setText("Hi!\n\n" +
                "You've been invited to join the sphere '" + sphereName + "'.\n" +
                "It looks like you don't have an account yet. Create one here to accept the invitation:\n\n" +
                "http://localhost:4200/register\n\n" +
                "Best regards,\nThe ShareSphere Team");

        mailSender.send(message);
    }
}