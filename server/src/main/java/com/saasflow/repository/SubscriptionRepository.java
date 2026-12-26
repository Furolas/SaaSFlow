package com.saasflow.repository;

import com.saasflow.domain.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {
    List<Subscription> findAllByCompany_Id(UUID companyId);
    Subscription findByCompany_Id(UUID id);
}
