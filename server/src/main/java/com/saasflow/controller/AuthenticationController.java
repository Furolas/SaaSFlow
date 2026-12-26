package com.saasflow.controller;

import com.saasflow.dto.IdentityDtos.*;
import com.saasflow.security.Actor;
import com.saasflow.service.IdentityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class AuthenticationController {
    private final IdentityService identity;
    public AuthenticationController(IdentityService identity) { this.identity = identity; }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Session register(@Valid @RequestBody Register body) {
        return identity.register(body);
    }

    @PostMapping("/auth/login")
    public Session login(@Valid @RequestBody Login body) {
        return identity.login(body);
    }

    @PostMapping("/auth/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@AuthenticationPrincipal Actor actor) {
        identity.logout(actor);
    }

    @GetMapping("/auth/me")
    public Profile me(@AuthenticationPrincipal Actor actor) {
        return identity.me(actor);
    }

    @PatchMapping("/auth/me")
    public Profile rename(@AuthenticationPrincipal Actor actor, @Valid @RequestBody Rename body) {
        return identity.rename(actor, body);
    }
}
