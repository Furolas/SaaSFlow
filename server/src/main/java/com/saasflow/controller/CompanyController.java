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
public class CompanyController {
    private final IdentityService identity;
    public CompanyController(IdentityService identity) { this.identity = identity; }

    @GetMapping("/company")
    public CompanyView company(@AuthenticationPrincipal Actor actor) {
        return identity.company(actor);
    }
}
