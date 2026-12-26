package com.saasflow.security;

import com.saasflow.repository.UserRepository;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class SessionAuthentication {
    private final UserRepository users;
    public SessionAuthentication(UserRepository users) { this.users = users; }

    @Transactional(readOnly = true)
    public UsernamePasswordAuthenticationToken authenticate(Jwt jwt) {
        UUID id;
        try { id = UUID.fromString(jwt.getSubject()); }
        catch (RuntimeException e) { throw invalid(); }
        Object version = jwt.getClaims().get("version");
        var user = users.findById(id).filter(u -> u.getActive()).orElseThrow(this::invalid);
        if (!(version instanceof Long || version instanceof Integer)
                || ((Number)version).longValue() != user.getTokenVersion()
                || jwt.getExpiresAt() == null || !jwt.getExpiresAt().isAfter(java.time.Instant.now())) throw invalid();
        var actor = new Actor(id, user.getCompany().getId(), user.getTokenVersion());
        return UsernamePasswordAuthenticationToken.authenticated(actor, null, List.of());
    }
    private InvalidBearerTokenException invalid() { return new InvalidBearerTokenException("Invalid session"); }
}
