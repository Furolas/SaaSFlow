package com.saasflow.service;

import com.saasflow.domain.*;
import com.saasflow.repository.*;
import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.exception.ApiFailure;
import com.saasflow.security.Actor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class ObservabilityService {
    private final TenantOperations operations;
    private final NotificationRepository notifications;
    private final AuditLogRepository audit;
    private final LeadRepository leads;
    private final SubscriptionService quota;

    public ObservabilityService(TenantOperations operations, NotificationRepository notifications, AuditLogRepository audit, LeadRepository leads, SubscriptionService quota) {
        this.operations = operations;
        this.notifications = notifications;
        this.audit = audit;
        this.leads = leads;
        this.quota = quota;
    }

    private NotificationView view(Notification n) {
        return new NotificationView(n.getId(),n.getTitle(),n.getMessage(),n.getReadAt(),n.getCreatedAt());
    }
    public ListPage<NotificationView> notifications(Actor actor,int page,int size) {
        operations.authorize(actor,"notifications.read",false);
        return Pagination.from(notifications.findByUser_IdAndUser_Company_Id(actor.userId(),actor.companyId(),Pagination.request(page,size)).map(this::view));
    }
    @Transactional
    public NotificationView read(Actor actor,UUID id) {
        var user = operations.authorize(actor,"notifications.update",true);
        var n = notifications.findByIdAndUser_IdAndUser_Company_Id(id,actor.userId(),actor.companyId()).orElseThrow(ApiFailure::missing);
        if (n.getReadAt()==null) {
            n.setReadAt(Instant.now());
            operations.record(user,"MARK_READ","Notification",id);
        }
        return view(n);
    }
    @Transactional
    public void readAll(Actor actor) {
        var user = operations.authorize(actor,"notifications.update",true);
        if (notifications.markAll(actor.userId(),actor.companyId(),Instant.now()) > 0)
            operations.record(user,"MARK_ALL_READ","User",actor.userId());
    }
    public ListPage<AuditView> audit(Actor actor,int page,int size) {
        var user = operations.authorize(actor,"audit.read",false);
        if (!Set.of("OWNER","ADMIN").contains(user.getRole().getCode())) throw ApiFailure.forbidden();
        return Pagination.from(audit.findByCompany_Id(actor.companyId(),Pagination.request(page,size)).map(a ->
                new AuditView(a.getId(),a.getActorUser().getId(),a.getAction(),a.getEntityType(),a.getEntityId(),a.getCreatedAt())));
    }
    public Dashboard dashboard(Actor actor) {
        operations.authorize(actor,"dashboard.read",false);
        var limits = quota.currentUsage(actor.companyId());
        var counts = new EnumMap<LeadStatus,Long>(LeadStatus.class);
        for (var status : LeadStatus.values()) counts.put(status,0L);
        for (var row : leads.countsByStatus(actor.companyId())) counts.put(LeadStatus.valueOf(row.getStatus()),row.getTotal());
        return new Dashboard(limits.get(Resource.customers).used(),limits.get(Resource.users).used(),limits.get(Resource.teams).used(),counts,limits);
    }
}
