package com.hela.controller;

import com.hela.dto.request.UpdateProfileRequest;
import com.hela.dto.response.ProfileResponse;
import com.hela.entity.User;
import com.hela.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserRepository userRepository;

    // GET /api/v1/profile
    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(toResponse(user));
    }

    // PATCH /api/v1/profile
    @PatchMapping
    public ResponseEntity<ProfileResponse> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateProfileRequest request) {

        if (request.displayName() != null) {
            user.setDisplayName(request.displayName());
        }
        userRepository.save(user);
        return ResponseEntity.ok(toResponse(user));
    }

    private ProfileResponse toResponse(User user) {
        return new ProfileResponse(
                user.getId(),
                user.getPhoneNumber(),
                user.getDisplayName(),
                user.getCreatedAt(),
                user.getLastSeenAt()
        );
    }
}
