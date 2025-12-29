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
        message.setSubject("Ai fost invitat în ShareSphere!");
        message.setText("Salut!\n\n" +
                "Ai fost invitat sa te alături sferei '" + sphereName + "'.\n" +
                "Momentan nu ai cont. Creeaza-ți unul aici pentru a accepta invitatia:\n\n" +
                "http://localhost:4200/register\n\n" +
                "O zi faină,\nEchipa ShareSphere");

        mailSender.send(message);
    }
}