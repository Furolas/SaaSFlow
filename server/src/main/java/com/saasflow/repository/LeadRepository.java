package com.saasflow.repository;

import com.saasflow.domain.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface LeadRepository extends JpaRepository<Lead, UUID> {
    List<Lead> findAllByCompany_Id(UUID companyId);
    long countByCompany_Id(UUID id);
    java.util.Optional<Lead> findByIdAndCompany_Id(UUID id, UUID companyId);
    boolean existsByCustomer_IdAndCompany_Id(UUID customerId,UUID companyId);
    org.springframework.data.domain.Page<Lead> findByCompany_Id(UUID id,org.springframework.data.domain.Pageable page);
    org.springframework.data.domain.Page<Lead> findByCompany_IdAndStatus(UUID id,String status,org.springframework.data.domain.Pageable page);
    @org.springframework.data.jpa.repository.Query("select l.status as status, count(l) as total from Lead l where l.company.id = :company group by l.status")
    java.util.List<StatusCount> countsByStatus(UUID company);
    interface StatusCount { String getStatus(); long getTotal(); }
}
