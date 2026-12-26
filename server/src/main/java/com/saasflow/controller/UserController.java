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
public class UserController {
    private final IdentityService identity;
    public UserController(IdentityService identity) { this.identity = identity; }

    @GetMapping("/users")
    public Users list(@AuthenticationPrincipal Actor actor, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return identity.list(actor, page, size);
    }

    @GetMapping("/users/{id}")
    public UserView user(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        return identity.user(actor, id);
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public UserView create(@AuthenticationPrincipal Actor actor, @Valid @RequestBody CreateUser body) {
        return identity.create(actor, body);
    }

    @PutMapping("/users/{id}")
    public UserView update(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody UpdateUser body) {
        return identity.update(actor, id, body);
    }

    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        identity.deactivate(actor, id);
    }
}
