package com.saasflow.repository;

import com.saasflow.domain.LeadActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface LeadActivityRepository extends JpaRepository<LeadActivity, UUID> {
    List<LeadActivity> findAllByLead_Company_Id(UUID companyId);
    org.springframework.data.domain.Page<LeadActivity> findByLead_IdAndLead_Company_Id(UUID id,UUID company,org.springframework.data.domain.Pageable page);
    void deleteByLead_IdAndLead_Company_Id(UUID id,UUID company);
}
