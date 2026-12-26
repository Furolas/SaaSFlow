package com.saasflow.controller;

import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.security.Actor;
import com.saasflow.service.TeamService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class TeamController {
    private final TeamService service;
    public TeamController(TeamService service) { this.service = service; }

    @GetMapping("/teams")
    public ListPage<TeamView> list(@AuthenticationPrincipal Actor actor, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.list(actor, page, size);
    }

    @GetMapping("/teams/{id}")
    public TeamView get(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        return service.get(actor, id);
    }

    @PostMapping("/teams")
    @ResponseStatus(HttpStatus.CREATED)
    public TeamView create(@AuthenticationPrincipal Actor actor, @Valid @RequestBody TeamInput body) {
        return service.create(actor, body);
    }

    @PutMapping("/teams/{id}")
    public TeamView update(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody TeamInput body) {
        return service.update(actor, id, body);
    }

    @DeleteMapping("/teams/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        service.delete(actor, id);
    }

    @GetMapping("/teams/{id}/members")
    public List<UserView> members(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        return service.members(actor, id);
    }

    @PostMapping("/teams/{id}/members")
    @ResponseStatus(HttpStatus.CREATED)
    public UserView add(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody MemberInput body) {
        return service.add(actor, id, body);
    }

    @DeleteMapping("/teams/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @PathVariable UUID userId) {
        service.remove(actor, id, userId);
    }
}
