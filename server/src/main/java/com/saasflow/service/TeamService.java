package com.saasflow.service;

import com.saasflow.domain.*;
import com.saasflow.repository.*;
import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.exception.ApiFailure;
import com.saasflow.security.Actor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class TeamService {
    private final TenantOperations operations;
    private final SubscriptionService quota;
    private final TeamRepository teams;
    private final TeamMemberRepository members;
    private final UserRepository users;

    public TeamService(TenantOperations operations, SubscriptionService quota, TeamRepository teams, TeamMemberRepository members, UserRepository users) {
        this.operations = operations;
        this.quota = quota;
        this.teams = teams;
        this.members = members;
        this.users = users;
    }

    private Team scoped(Actor actor,UUID id) {
        return teams.findByIdAndCompany_Id(id,actor.companyId()).orElseThrow(ApiFailure::missing);
    }
    private TeamView view(Team t) { return new TeamView(t.getId(),t.getName(),t.getCreatedAt()); }
    private void name(Team team,TeamInput body) {
        team.setName(body.name());
        team.setNormalizedName(body.name().toLowerCase(Locale.ROOT));
    }
    public ListPage<TeamView> list(Actor actor,int page,int size) {
        operations.authorize(actor,"teams.read",false);
        return Pagination.from(teams.findByCompany_Id(actor.companyId(),Pagination.request(page,size)).map(this::view));
    }
    public TeamView get(Actor actor,UUID id) {
        operations.authorize(actor,"teams.read",false);
        return view(scoped(actor,id));
    }
    @Transactional
    public TeamView create(Actor actor,TeamInput body) {
        User user = operations.authorize(actor,"teams.create",true);
        quota.requireCapacity(actor.companyId(),Resource.teams);
        var team = new Team();
        team.setCompany(user.getCompany());
        team.setCreatedAt(Instant.now());
        name(team,body);
        teams.saveAndFlush(team);
        operations.record(user,"CREATE","Team",team.getId());
        return view(team);
    }
    @Transactional
    public TeamView update(Actor actor,UUID id,TeamInput body) {
        User user = operations.authorize(actor,"teams.update",true);
        var team = scoped(actor,id);
        name(team,body);
        operations.record(user,"UPDATE","Team",id);
        return view(team);
    }
    @Transactional
    public void delete(Actor actor,UUID id) {
        User user = operations.authorize(actor,"teams.delete",true);
        var team = scoped(actor,id);
        members.deleteByTeam_IdAndTeam_Company_Id(id,actor.companyId());
        teams.delete(team);
        operations.record(user,"DELETE","Team",id);
    }
    public List<UserView> members(Actor actor,UUID id) {
        operations.authorize(actor,"teams.read",false);
        scoped(actor,id);
        return members.findByTeam_IdAndTeam_Company_IdAndUser_Company_Id(id,actor.companyId(),actor.companyId())
                .stream().map(m -> IdentityService.view(m.getUser())).toList();
    }
    @Transactional
    public UserView add(Actor actor,UUID id,MemberInput body) {
        User admin = operations.authorize(actor,"teams.members.manage",true);
        var team = scoped(actor,id);
        var user = users.findByIdAndCompany_Id(body.userId(),actor.companyId()).orElseThrow(ApiFailure::missing);
        if (!user.getActive()) throw ApiFailure.invalid();
        if (members.existsById(new TeamMember.Key(id,body.userId()))) throw new ApiFailure(409,"CONFLICT","Already a member");
        var m = new TeamMember();
        m.setTeam(team);
        m.setUser(user);
        m.setJoinedAt(Instant.now());
        members.save(m);
        operations.record(admin,"ADD_MEMBER","Team",id);
        return IdentityService.view(user);
    }
    @Transactional
    public void remove(Actor actor,UUID id,UUID userId) {
        User admin = operations.authorize(actor,"teams.members.manage",true);
        scoped(actor,id);
        users.findByIdAndCompany_Id(userId,actor.companyId()).orElseThrow(ApiFailure::missing);
        var m = members.findById(new TeamMember.Key(id,userId)).orElseThrow(ApiFailure::missing);
        members.delete(m);
        operations.record(admin,"REMOVE_MEMBER","Team",id);
    }
}
