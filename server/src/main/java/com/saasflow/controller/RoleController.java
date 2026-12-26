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
public class RoleController {
    private final IdentityService identity;
    public RoleController(IdentityService identity) { this.identity = identity; }

    @GetMapping("/roles")
    public List<RoleView> roles(@AuthenticationPrincipal Actor actor) {
        return identity.roles(actor);
    }

    @GetMapping("/permissions")
    public List<PermissionView> permissions(@AuthenticationPrincipal Actor actor) {
        return identity.permissions(actor);
    }

    @PutMapping("/roles/{id}/permissions")
    public RoleView edit(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody Grants body) {
        return identity.edit(actor, id, body);
    }
}
