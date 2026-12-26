package com.saasflow.service;

import com.saasflow.domain.AuditLog;
import com.saasflow.domain.User;
import com.saasflow.exception.ApiFailure;
import com.saasflow.repository.*;
import com.saasflow.security.Actor;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
@Transactional(propagation = Propagation.MANDATORY)
public class TenantOperations {
    private final CompanyRepository companies;
    private final UserRepository users;
    private final RolePermissionRepository grants;
    private final AuditLogRepository audit;

    public TenantOperations(CompanyRepository companies, UserRepository users,
                            RolePermissionRepository grants, AuditLogRepository audit) {
        this.companies = companies;
        this.users = users;
        this.grants = grants;
        this.audit = audit;
    }

    User authorize(Actor actor, String permission, boolean write) {
        if (write) companies.lockForWrite(actor.companyId());
        User user = users.findByIdAndCompany_Id(actor.userId(),actor.companyId()).orElseThrow(ApiFailure::unauthorized);
        if (!user.getActive() || user.getTokenVersion() != actor.version()) throw ApiFailure.unauthorized();
        if (permission != null && !grants.codesForRole(user.getRole().getId()).contains(permission)) throw ApiFailure.forbidden();
        return user;
    }

    void record(User actor, String action, String type, UUID id) {
        AuditLog entry = new AuditLog();
        entry.setCompany(actor.getCompany());
        entry.setActorUser(actor);
        entry.setAction(action);
        entry.setEntityType(type);
        entry.setEntityId(id);
        entry.setCreatedAt(Instant.now());
        audit.save(entry);
    }
}
