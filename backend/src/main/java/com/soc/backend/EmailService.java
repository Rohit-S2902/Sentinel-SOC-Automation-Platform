package com.soc.backend;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String recipient, String resetLink) {

        if (fromAddress == null || fromAddress.isBlank()) {
            throw new IllegalStateException(
                    "Email sender address is not configured."
            );
        }

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromAddress);
        message.setTo(recipient);
        message.setSubject("Sentinel SOC - Password Reset");
        message.setText(
                "A password reset was requested for your Sentinel SOC account.\n\n"
                + "Use the following link to reset your password:\n\n"
                + resetLink
                + "\n\n"
                + "This link expires in 15 minutes and can only be used once.\n\n"
                + "If you did not request this change, ignore this email.\n\n"
                + "Sentinel SOC Security Team"
        );

        mailSender.send(message);
    }
}
