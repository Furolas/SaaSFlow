package com.saasflow.repository;

import com.saasflow.domain.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    List<AuditLog> findAllByCompany_Id(UUID companyId);
    org.springframework.data.domain.Page<AuditLog> findByCompany_Id(UUID id,org.springframework.data.domain.Pageable page);
}
