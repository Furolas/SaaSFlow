package com.saasflow.repository;

import com.saasflow.domain.TeamMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface TeamMemberRepository extends JpaRepository<TeamMember, TeamMember.Key> {
    List<TeamMember> findAllByTeam_Company_Id(UUID companyId);
    java.util.List<TeamMember> findByTeam_IdAndTeam_Company_IdAndUser_Company_Id(UUID id,UUID teamCompany,UUID userCompany);
    void deleteByTeam_IdAndTeam_Company_Id(UUID id,UUID company);
}
