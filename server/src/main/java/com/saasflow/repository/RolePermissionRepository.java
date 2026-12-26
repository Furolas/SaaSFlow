package com.saasflow.repository;

import com.saasflow.domain.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface RolePermissionRepository extends JpaRepository<RolePermission, RolePermission.Key> {
    List<RolePermission> findAllByRole_Company_Id(UUID companyId);
    @org.springframework.data.jpa.repository.Query("select rp.permission.code from RolePermission rp where rp.role.id = :id order by rp.permission.code")
    java.util.List<String> codesForRole(UUID id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("delete from RolePermission rp where rp.role.id = :id")
    void clearRole(UUID id);
}
