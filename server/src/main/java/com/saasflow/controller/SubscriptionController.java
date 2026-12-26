package com.saasflow.controller;

import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.security.Actor;
import com.saasflow.service.SubscriptionService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class SubscriptionController {
    private final SubscriptionService service;
    public SubscriptionController(SubscriptionService service) { this.service = service; }

    @GetMapping("/plans")
    public List<PlanView> plans(@AuthenticationPrincipal Actor actor) {
        return service.plans(actor);
    }

    @GetMapping("/subscription")
    public SubscriptionView subscription(@AuthenticationPrincipal Actor actor) {
        return service.subscription(actor);
    }

    @PutMapping("/subscription")
    public SubscriptionView switchPlan(@AuthenticationPrincipal Actor actor, @Valid @RequestBody PlanChoice body) {
        return service.switchPlan(actor, body);
    }
}
