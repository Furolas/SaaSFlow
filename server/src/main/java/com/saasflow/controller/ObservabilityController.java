package com.saasflow.controller;

import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.security.Actor;
import com.saasflow.service.ObservabilityService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class ObservabilityController {
    private final ObservabilityService service;
    public ObservabilityController(ObservabilityService service) { this.service = service; }

    @GetMapping("/notifications")
    public ListPage<NotificationView> notifications(@AuthenticationPrincipal Actor actor, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.notifications(actor, page, size);
    }

    @PatchMapping("/notifications/{id}/read")
    public NotificationView read(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        return service.read(actor, id);
    }

    @PatchMapping("/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void readAll(@AuthenticationPrincipal Actor actor) {
        service.readAll(actor);
    }

    @GetMapping("/audit-logs")
    public ListPage<AuditView> audit(@AuthenticationPrincipal Actor actor, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.audit(actor, page, size);
    }

    @GetMapping("/dashboard")
    public Dashboard dashboard(@AuthenticationPrincipal Actor actor) {
        return service.dashboard(actor);
    }
}
