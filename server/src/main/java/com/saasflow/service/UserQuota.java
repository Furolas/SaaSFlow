package com.saasflow.service;

import com.saasflow.repository.*;
import com.saasflow.exception.ApiFailure;
import org.springframework.stereotype.Component;
import java.util.UUID;

@Component
public class UserQuota {
    private final SubscriptionRepository subscriptions;
    private final UserRepository users;
    public UserQuota(SubscriptionRepository subscriptions, UserRepository users) {
        this.subscriptions = subscriptions;
        this.users = users;
    }
    // The calling transaction holds the company write lock.
    public void requireAvailable(UUID companyId) {
        int limit = subscriptions.findByCompany_Id(companyId).getPlan().getMaxUsers();
        if (users.countByCompany_IdAndActiveTrue(companyId) >= limit)
            throw new ApiFailure(409, "QUOTA_EXCEEDED", "Active user limit reached");
    }
}
