package com.saasflow.repository;

import com.saasflow.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    List<User> findAllByCompany_Id(UUID companyId);
    java.util.Optional<User> findByEmail(String email);
    java.util.Optional<User> findByIdAndCompany_Id(UUID id, UUID companyId);
    org.springframework.data.domain.Page<User> findByCompany_Id(UUID id, org.springframework.data.domain.Pageable pageable);
    long countByCompany_IdAndActiveTrue(UUID id);
}
