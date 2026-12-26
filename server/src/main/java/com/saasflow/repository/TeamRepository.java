package com.saasflow.repository;

import com.saasflow.domain.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface TeamRepository extends JpaRepository<Team, UUID> {
    List<Team> findAllByCompany_Id(UUID companyId);
    long countByCompany_Id(UUID id);
    java.util.Optional<Team> findByIdAndCompany_Id(UUID id, UUID companyId);
    org.springframework.data.domain.Page<Team> findByCompany_Id(UUID id,org.springframework.data.domain.Pageable page);
}
