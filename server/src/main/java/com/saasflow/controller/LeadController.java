package com.saasflow.controller;

import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.security.Actor;
import com.saasflow.service.LeadService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class LeadController {
    private final LeadService service;
    public LeadController(LeadService service) { this.service = service; }

    @GetMapping("/leads")
    public ListPage<LeadView> list(@AuthenticationPrincipal Actor actor, @RequestParam(required=false) LeadStatus status, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.list(actor, status, page, size);
    }

    @GetMapping("/leads/{id}")
    public LeadView get(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        return service.get(actor, id);
    }

    @PostMapping("/leads")
    @ResponseStatus(HttpStatus.CREATED)
    public LeadView create(@AuthenticationPrincipal Actor actor, @Valid @RequestBody LeadInput body) {
        return service.create(actor, body);
    }

    @PutMapping("/leads/{id}")
    public LeadView update(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody LeadInput body) {
        return service.update(actor, id, body);
    }

    @PatchMapping("/leads/{id}/status")
    public LeadView status(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody StatusInput body) {
        return service.status(actor, id, body);
    }

    @DeleteMapping("/leads/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        service.delete(actor, id);
    }

    @GetMapping("/leads/{id}/activities")
    public ListPage<ActivityView> activities(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.activities(actor, id, page, size);
    }

    @PostMapping("/leads/{id}/activities")
    @ResponseStatus(HttpStatus.CREATED)
    public ActivityView addActivity(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody TextInput body) {
        return service.addActivity(actor, id, body);
    }
}
