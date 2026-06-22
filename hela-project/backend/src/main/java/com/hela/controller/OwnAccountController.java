package com.hela.controller;

import com.hela.dto.request.OwnAccountRequest;
import com.hela.dto.response.OwnAccountResponse;
import com.hela.entity.User;
import com.hela.service.OwnAccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
public class OwnAccountController {

    private final OwnAccountService ownAccountService;

    // GET /api/v1/accounts — user's known own accounts
    @GetMapping
    public ResponseEntity<List<OwnAccountResponse>> list(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ownAccountService.getOwnAccounts(user));
    }

    // POST /api/v1/accounts/resolve — user answers "this is my Equity savings account"
    @PostMapping("/resolve")
    public ResponseEntity<OwnAccountResponse> resolve(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody OwnAccountRequest request) {
        return ResponseEntity.ok(ownAccountService.resolveIntent(user, request));
    }
}
