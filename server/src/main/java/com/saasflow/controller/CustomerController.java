package com.saasflow.controller;

import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.security.Actor;
import com.saasflow.service.CustomerService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class CustomerController {
    private final CustomerService service;
    public CustomerController(CustomerService service) { this.service = service; }

    @GetMapping("/customers")
    public ListPage<CustomerView> list(@AuthenticationPrincipal Actor actor, @RequestParam(required=false) String search, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.list(actor, search, page, size);
    }

    @GetMapping("/customers/{id}")
    public CustomerView get(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        return service.get(actor, id);
    }

    @PostMapping("/customers")
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerView create(@AuthenticationPrincipal Actor actor, @Valid @RequestBody CustomerInput body) {
        return service.create(actor, body);
    }

    @PutMapping("/customers/{id}")
    public CustomerView update(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody CustomerInput body) {
        return service.update(actor, id, body);
    }

    @DeleteMapping("/customers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Actor actor, @PathVariable UUID id) {
        service.delete(actor, id);
    }

    @GetMapping("/customers/{id}/notes")
    public ListPage<NoteView> notes(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.notes(actor, id, page, size);
    }

    @PostMapping("/customers/{id}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public NoteView addNote(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @Valid @RequestBody TextInput body) {
        return service.addNote(actor, id, body);
    }

    @DeleteMapping("/customers/{id}/notes/{noteId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNote(@AuthenticationPrincipal Actor actor, @PathVariable UUID id, @PathVariable UUID noteId) {
        service.deleteNote(actor, id, noteId);
    }
}
