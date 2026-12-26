package com.saasflow.repository;

import com.saasflow.domain.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PlanRepository extends JpaRepository<Plan, UUID> {
    Plan findByCode(String code);
}
