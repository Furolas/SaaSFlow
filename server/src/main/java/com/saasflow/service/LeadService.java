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
public class LeadService {
    private final TenantOperations operations;
    private final SubscriptionService quota;
    private final CustomerService customers;
    private final UserRepository users;
    private final LeadRepository leads;
    private final LeadActivityRepository activities;
    private final NotificationRepository notifications;
    private final RolePermissionRepository grants;

    public LeadService(TenantOperations operations, SubscriptionService quota, CustomerService customers, UserRepository users, LeadRepository leads, LeadActivityRepository activities, NotificationRepository notifications, RolePermissionRepository grants) {
        this.operations = operations;
        this.quota = quota;
        this.customers = customers;
        this.users = users;
        this.leads = leads;
        this.activities = activities;
        this.notifications = notifications;
        this.grants = grants;
    }

    private Lead scoped(Actor actor,UUID id) {
        return leads.findByIdAndCompany_Id(id,actor.companyId()).orElseThrow(ApiFailure::missing);
    }
    private LeadView view(Lead l) {
        return new LeadView(l.getId(),l.getTitle(),l.getCustomer().getId(),l.getCustomer().getFullName(),
                l.getAssignedUser()==null ? null : l.getAssignedUser().getId(),l.getEstimatedValue(),l.getStatus(),l.getCreatedAt(),l.getUpdatedAt());
    }
    public ListPage<LeadView> list(Actor actor,LeadStatus status,int page,int size) {
        operations.authorize(actor,"leads.read",false);
        var paging = Pagination.request(page,size);
        var result = status == null ? leads.findByCompany_Id(actor.companyId(),paging)
                : leads.findByCompany_IdAndStatus(actor.companyId(),status.name(),paging);
        return Pagination.from(result.map(this::view));
    }
    public LeadView get(Actor actor,UUID id) {
        operations.authorize(actor,"leads.read",false);
        return view(scoped(actor,id));
    }
    private void assign(Actor actor,User user,Lead lead,LeadInput body) {
        lead.setCustomer(customers.scoped(actor,body.customerId()));
        User assignee = null;
        if (body.assignedUserId() != null) {
            if (!user.getId().equals(body.assignedUserId()) && !grants.codesForRole(user.getRole().getId()).contains("users.read"))
                throw ApiFailure.forbidden();
            assignee = users.findByIdAndCompany_Id(body.assignedUserId(),actor.companyId()).orElseThrow(ApiFailure::missing);
            if (!assignee.getActive()) throw ApiFailure.invalid();
        }
        lead.setAssignedUser(assignee);
        lead.setTitle(body.title());
        lead.setEstimatedValue(body.estimatedValue());
        lead.setUpdatedAt(Instant.now());
    }
    private void notifyAssignee(Lead lead,String title) {
        User recipient = lead.getAssignedUser();
        if (recipient == null || !recipient.getActive()) return;
        var n = new Notification();
        n.setUser(recipient);
        n.setTitle(title);
        n.setMessage(lead.getTitle());
        n.setCreatedAt(Instant.now());
        notifications.save(n);
    }
    private LeadActivity append(User user,Lead lead,String type,String text) {
        var a = new LeadActivity();
        a.setAuthorUser(user);
        a.setLead(lead);
        a.setText(text);
        a.setType(type);
        a.setCreatedAt(Instant.now());
        return activities.save(a);
    }
    private void transition(User user,Lead lead,LeadStatus status) {
        if (lead.getStatus().equals(status.name())) return;
        String previous = lead.getStatus();
        lead.setStatus(status.name());
        lead.setUpdatedAt(Instant.now());
        append(user,lead,"STATUS_CHANGE",previous + " -> " + status.name());
        notifyAssignee(lead,"Lead status changed");
    }
    @Transactional
    public LeadView create(Actor actor,LeadInput body) {
        User user = operations.authorize(actor,"leads.create",true);
        quota.requireCapacity(actor.companyId(),Resource.leads);
        var lead = new Lead();
        lead.setCompany(user.getCompany());
        lead.setCreatedAt(Instant.now());
        lead.setStatus(body.status().name());
        assign(actor,user,lead,body);
        leads.save(lead);
        notifyAssignee(lead,"Lead assigned");
        operations.record(user,"CREATE","Lead",lead.getId());
        return view(lead);
    }
    @Transactional
    public LeadView update(Actor actor,UUID id,LeadInput body) {
        User user = operations.authorize(actor,"leads.update",true);
        var lead = scoped(actor,id);
        UUID previous = lead.getAssignedUser()==null ? null : lead.getAssignedUser().getId();
        assign(actor,user,lead,body);
        if (!Objects.equals(previous,body.assignedUserId())) notifyAssignee(lead,"Lead assigned");
        transition(user,lead,body.status());
        operations.record(user,"UPDATE","Lead",id);
        return view(lead);
    }
    @Transactional
    public LeadView status(Actor actor,UUID id,StatusInput body) {
        User user = operations.authorize(actor,"leads.update",true);
        var lead = scoped(actor,id);
        if (!lead.getStatus().equals(body.status().name())) {
            transition(user,lead,body.status());
            operations.record(user,"STATUS_CHANGE","Lead",id);
        }
        return view(lead);
    }
    @Transactional
    public void delete(Actor actor,UUID id) {
        User user = operations.authorize(actor,"leads.delete",true);
        var lead = scoped(actor,id);
        activities.deleteByLead_IdAndLead_Company_Id(id,actor.companyId());
        leads.delete(lead);
        operations.record(user,"DELETE","Lead",id);
    }
    private ActivityView view(LeadActivity a) {
        return new ActivityView(a.getId(),a.getType(),a.getText(),a.getAuthorUser().getId(),a.getCreatedAt());
    }
    public ListPage<ActivityView> activities(Actor actor,UUID id,int page,int size) {
        operations.authorize(actor,"activities.read",false);
        scoped(actor,id);
        return Pagination.from(activities.findByLead_IdAndLead_Company_Id(id,actor.companyId(),Pagination.request(page,size)).map(this::view));
    }
    @Transactional
    public ActivityView addActivity(Actor actor,UUID id,TextInput body) {
        User user = operations.authorize(actor,"activities.create",true);
        var a = append(user,scoped(actor,id),"NOTE",body.text());
        operations.record(user,"CREATE","LeadActivity",a.getId());
        return view(a);
    }
}
