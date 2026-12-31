package com.soc.backend;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PasswordResetService {

    private static final Logger logger
            = LoggerFactory.getLogger(PasswordResetService.class);

    private static final int TOKEN_EXPIRY_MINUTES = 15;

    private static final String GENERIC_MESSAGE
            = "If an account exists with that email, password reset instructions will be sent.";

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Transactional
    public String requestPasswordReset(String email) {

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return GENERIC_MESSAGE;
        }

        String rawToken = generateSecureToken();
        String tokenHash = hashToken(rawToken);

        tokenRepository.deleteByUser(user);

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setTokenHash(tokenHash);
        resetToken.setExpiresAt(
                LocalDateTime.now().plusMinutes(TOKEN_EXPIRY_MINUTES)
        );

        tokenRepository.save(resetToken);

        String resetLink = frontendBaseUrl
                + "/reset-password?token="
                + rawToken;

        try {
            emailService.sendPasswordResetEmail(
                    user.getEmail(),
                    resetLink
            );
        } catch (RuntimeException exception) {

            tokenRepository.deleteByUser(user);

            logger.warn(
                    "Password reset email delivery failed. Check SMTP configuration."
            );
        }

        return GENERIC_MESSAGE;
    }

    @Transactional
    public String resetPassword(String rawToken, String newPassword) {

        if (rawToken == null || rawToken.isBlank()
                || newPassword == null || newPassword.isBlank()) {

            throw invalidTokenException();
        }

        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken = tokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .orElseThrow(this::invalidTokenException);

        if (resetToken.isUsed()
                || resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {

            throw invalidTokenException();
        }

        int passwordBytes = newPassword.getBytes(
                StandardCharsets.UTF_8
        ).length;

        if (passwordBytes > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password exceeds the maximum supported length."
            );
        }

        User user = resetToken.getUser();

        user.setPassword(passwordEncoder.encode(newPassword));

        // Invalidate all previously issued JWT sessions.
        user.incrementTokenVersion();

        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);

        return "Password has been reset successfully.";
    }

    private String generateSecureToken() {

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(
                    "Unable to generate password reset token hash.",
                    exception
            );
        }
    }

    private ResponseStatusException invalidTokenException() {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password reset link is invalid or has expired."
        );
    }
}
