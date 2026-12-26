package com.saasflow.repository;

import com.saasflow.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface RoleRepository extends JpaRepository<Role, UUID> {
    List<Role> findAllByCompany_Id(UUID companyId);
    java.util.Optional<Role> findByCompany_IdAndCode(UUID id, String code);
    java.util.Optional<Role> findByIdAndCompany_Id(UUID id, UUID companyId);
}
