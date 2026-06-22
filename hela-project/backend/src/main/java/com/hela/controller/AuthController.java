package com.hela.controller;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.hela.dto.response.AuthResponse;
import com.hela.entity.Subscription;
import com.hela.entity.User;
import com.hela.enums.SubscriptionStatus;
import com.hela.repository.SubscriptionRepository;
import com.hela.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final FirebaseAuth firebaseAuth;
    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository;

    /**
     * POST /api/v1/auth/login
     *
     * Mobile sends Firebase ID token after phone OTP verification.
     * We verify it, create the user if new, return their profile.
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestHeader("Authorization") String bearerToken) {
        try {
            String idToken = bearerToken.replace("Bearer ", "");
            FirebaseToken decoded = firebaseAuth.verifyIdToken(idToken);

            String firebaseUid = decoded.getUid();
            String phone = (String) decoded.getClaims().get("phone_number");

            User user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseGet(() -> createUser(firebaseUid, phone));

            // Update last seen
            user.setLastSeenAt(LocalDateTime.now());
            userRepository.save(user);

            boolean isPremium = subscriptionRepository
                    .existsByUserIdAndStatus(user.getId(), SubscriptionStatus.ACTIVE);

            return ResponseEntity.ok(new AuthResponse(
                    user.getId(),
                    user.getPhoneNumber(),
                    user.getDisplayName(),
                    isPremium,
                    user.getCreatedAt()
            ));

        } catch (Exception e) {
            log.error("Auth failed: {}", e.getMessage());
            return ResponseEntity.status(401).build();
        }
    }

    private User createUser(String firebaseUid, String phone) {
        User user = User.builder()
                .firebaseUid(firebaseUid)
                .phoneNumber(phone != null ? phone : firebaseUid)
                .build();
        user = userRepository.save(user);

        // Create free subscription record
        Subscription sub = Subscription.builder()
                .user(user)
                .status(SubscriptionStatus.FREE)
                .build();
        subscriptionRepository.save(sub);

        log.info("New user created: {}", user.getId());
        return user;
    }

    /**
     * POST /api/v1/auth/push-token
     * Mobile registers its Expo push token after notification permission granted.
     */
    @PostMapping("/push-token")
    public ResponseEntity<Void> registerPushToken(
            @org.springframework.security.core.annotation.AuthenticationPrincipal User user,
            @RequestBody java.util.Map<String, String> body) {
        user.setPushToken(body.get("pushToken"));
        userRepository.save(user);
        return ResponseEntity.ok().build();
    }
}
