package com.saasflow.service;

import com.saasflow.domain.*;
import com.saasflow.repository.*;
import com.saasflow.dto.CrmDtos.*;
import com.saasflow.exception.ApiFailure;
import com.saasflow.security.Actor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class SubscriptionService {
    private final TenantOperations operations;
    private final SubscriptionRepository subscriptions;
    private final PlanRepository plans;
    private final UserRepository users;
    private final CustomerRepository customers;
    private final LeadRepository leads;
    private final TeamRepository teams;

    public SubscriptionService(TenantOperations operations, SubscriptionRepository subscriptions, PlanRepository plans, UserRepository users, CustomerRepository customers, LeadRepository leads, TeamRepository teams) {
        this.operations = operations;
        this.subscriptions = subscriptions;
        this.plans = plans;
        this.users = users;
        this.customers = customers;
        this.leads = leads;
        this.teams = teams;
    }

    private PlanView view(Plan p) {
        return new PlanView(p.getCode(),p.getName(),p.getMaxUsers(),p.getMaxCustomers(),p.getMaxLeads(),p.getMaxTeams());
    }
    Limit usage(UUID company, Plan p, Resource resource) {
        return switch (resource) {
            case users -> new Limit(users.countByCompany_IdAndActiveTrue(company),p.getMaxUsers());
            case customers -> new Limit(customers.countByCompany_Id(company),p.getMaxCustomers());
            case leads -> new Limit(leads.countByCompany_Id(company),p.getMaxLeads());
            case teams -> new Limit(teams.countByCompany_Id(company),p.getMaxTeams());
        };
    }
    Map<Resource,Limit> usage(UUID company, Plan p) {
        var result = new EnumMap<Resource,Limit>(Resource.class);
        for (var resource : Resource.values()) result.put(resource,usage(company,p,resource));
        return result;
    }
    Map<Resource,Limit> currentUsage(UUID company) {
        return usage(company,subscriptions.findByCompany_Id(company).getPlan());
    }
    // Called inside the tenant's locked write transaction.
    void requireCapacity(UUID company, Resource resource) {
        var limit = usage(company, subscriptions.findByCompany_Id(company).getPlan(), resource);
        if (limit.used() >= limit.max()) {
            throw new ApiFailure(409, "QUOTA_EXCEEDED", "Plan limit reached");
        }
    }
    public List<PlanView> plans(Actor actor) {
        operations.authorize(actor,"plans.read",false);
        return plans.findAll().stream().map(this::view).toList();
    }
    private SubscriptionView view(Subscription s,Map<Resource,Limit> usage) {
        return new SubscriptionView(view(s.getPlan()),s.getStartedAt(),s.getUpdatedAt(),usage);
    }
    public SubscriptionView subscription(Actor actor) {
        operations.authorize(actor,"subscription.read",false);
        var s = subscriptions.findByCompany_Id(actor.companyId());
        return view(s,usage(actor.companyId(),s.getPlan()));
    }
    @Transactional
    public SubscriptionView switchPlan(Actor actor,PlanChoice body) {
        var user = operations.authorize(actor,"subscription.update",true);
        if (!user.getRole().getCode().equals("OWNER")) throw ApiFailure.forbidden();
        var plan = plans.findByCode(body.planCode());
        if (plan == null) throw ApiFailure.invalid();
        var counts = usage(actor.companyId(),plan);
        if (counts.values().stream().anyMatch(l -> l.used() > l.max()))
            throw new ApiFailure(409,"QUOTA_EXCEEDED","Current usage exceeds the selected plan");
        var sub = subscriptions.findByCompany_Id(actor.companyId());
        sub.setPlan(plan);
        sub.setUpdatedAt(Instant.now());
        operations.record(user,"SWITCH_PLAN","Subscription",sub.getId());
        return view(sub,counts);
    }
}
