package com.saasflow.service;

import com.saasflow.domain.*;
import com.saasflow.dto.CrmDtos.*;
import com.saasflow.exception.ApiFailure;
import com.saasflow.repository.*;
import com.saasflow.security.Actor;
import java.util.*;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;
import org.mockito.ArgumentCaptor;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class CrmServiceTest {
    private final TenantOperations identity = mock(TenantOperations.class);
    private final Actor actor = new Actor(UUID.randomUUID(),UUID.randomUUID(),0);
    private final CustomerRepository customers = mock(CustomerRepository.class);
    private final LeadRepository leads = mock(LeadRepository.class);
    private final TeamRepository teams = mock(TeamRepository.class);
    private final SubscriptionService quota = mock(SubscriptionService.class);
    private final User user = mock(User.class);

    static Stream<Arguments> boundaries() {
        return Stream.of(new int[]{3,20,10,2},new int[]{10,100,50,10}).flatMap(limits ->
            Arrays.stream(Resource.values()).flatMap(resource -> Stream.of(-1,0,1)
                .map(offset -> Arguments.of(resource,limits,offset))));
    }
    @ParameterizedTest
    @MethodSource("boundaries")
    void usesCorrectResourceCounterAndPlanLimit(Resource resource,int[] limits,int offset) {
        var plan = new Plan();
        plan.setMaxUsers(limits[0]);
        plan.setMaxCustomers(limits[1]);
        plan.setMaxLeads(limits[2]);
        plan.setMaxTeams(limits[3]);
        var subscriptions = mock(SubscriptionRepository.class);
        var subscription = new Subscription();
        subscription.setPlan(plan);
        UUID company = actor.companyId();
        when(subscriptions.findByCompany_Id(company)).thenReturn(subscription);
        var users = mock(UserRepository.class);
        long used = limits[resource.ordinal()] + offset;
        switch (resource) {
            case users -> when(users.countByCompany_IdAndActiveTrue(company)).thenReturn(used);
            case customers -> when(customers.countByCompany_Id(company)).thenReturn(used);
            case leads -> when(leads.countByCompany_Id(company)).thenReturn(used);
            case teams -> when(teams.countByCompany_Id(company)).thenReturn(used);
        }
        var service = new SubscriptionService(identity,subscriptions,null,users,customers,leads,teams);
        if (offset < 0) assertThatCode(() -> service.requireCapacity(company,resource)).doesNotThrowAnyException();
        else assertThatThrownBy(() -> service.requireCapacity(company,resource)).isInstanceOf(ApiFailure.class);
    }
    @Test
    void capturesNormalizedCustomerAndCompanyFromAuthenticatedUser() {
        var company = new Company();
        when(identity.authorize(actor,"customers.create",true)).thenReturn(user);
        when(user.getCompany()).thenReturn(company);
        var service = new CustomerService(identity,quota,customers,null,leads);
        service.create(actor,new CustomerInput("  Ada Example  "," ADA@EXAMPLE.TEST ",null));
        var capture = ArgumentCaptor.forClass(Customer.class);
        verify(customers).saveAndFlush(capture.capture());
        assertThat(capture.getValue().getCompany()).isSameAs(company);
        assertThat(capture.getValue().getEmail()).isEqualTo("ada@example.test");
        assertThat(capture.getValue().getFullName()).isEqualTo("Ada Example");
    }
    @Test
    void linkedCustomerIsNeverDeletedAndNotesRemain() {
        var notes = mock(CustomerNoteRepository.class);
        UUID id = UUID.randomUUID();
        when(customers.findByIdAndCompany_Id(id,actor.companyId())).thenReturn(Optional.of(new Customer()));
        when(leads.existsByCustomer_IdAndCompany_Id(id,actor.companyId())).thenReturn(true);
        var service = new CustomerService(identity,quota,customers,notes,leads);
        assertThatThrownBy(() -> service.delete(actor,id)).isInstanceOf(ApiFailure.class);
        verify(customers,never()).delete(any());
        verifyNoInteractions(notes);
    }
    @Test
    void unchangedLeadStatusDoesNotAppendOrNotify() {
        var activities = mock(LeadActivityRepository.class);
        var notifications = mock(NotificationRepository.class);
        var lead = new Lead();
        lead.setStatus("WON");
        lead.setCustomer(new Customer());
        UUID id = UUID.randomUUID();
        when(leads.findByIdAndCompany_Id(id,actor.companyId())).thenReturn(Optional.of(lead));
        var service = new LeadService(identity,quota,null,null,leads,activities,notifications,null);
        assertThat(service.status(actor,id,new StatusInput(LeadStatus.WON)).status()).isEqualTo("WON");
        verifyNoInteractions(activities,notifications);
    }
    @Test
    void foreignMemberCannotBeWritten() {
        var members = mock(TeamMemberRepository.class);
        var users = mock(UserRepository.class);
        UUID team = UUID.randomUUID(), member = UUID.randomUUID();
        when(teams.findByIdAndCompany_Id(team,actor.companyId())).thenReturn(Optional.of(new Team()));
        var service = new TeamService(identity,quota,teams,members,users);
        assertThatThrownBy(() -> service.add(actor,team,new MemberInput(member))).isInstanceOf(ApiFailure.class);
        verify(users).findByIdAndCompany_Id(member,actor.companyId());
        verify(members,never()).save(any());
    }
    @Test
    void unauthorizedAuditAndDashboardNeverQueryTenantData() {
        var audit = mock(AuditLogRepository.class);
        var service = new ObservabilityService(identity,null,audit,leads,quota);
        when(identity.authorize(actor,"audit.read",false)).thenThrow(ApiFailure.forbidden());
        when(identity.authorize(actor,"dashboard.read",false)).thenThrow(ApiFailure.forbidden());
        assertThatThrownBy(() -> service.audit(actor,0,20)).isInstanceOf(ApiFailure.class);
        assertThatThrownBy(() -> service.dashboard(actor)).isInstanceOf(ApiFailure.class);
        verifyNoInteractions(audit,leads,quota);
    }

    @Test
    void mismatchedNoteParentNeverDeletes() {
        var notes = mock(CustomerNoteRepository.class);
        UUID customer = UUID.randomUUID(), note = UUID.randomUUID();
        var service = new CustomerService(identity,quota,customers,notes,leads);
        assertThatThrownBy(() -> service.deleteNote(actor,customer,note)).isInstanceOf(ApiFailure.class);
        verify(notes).findByIdAndCustomer_IdAndCustomer_Company_Id(note,customer,actor.companyId());
        verify(notes,never()).delete(any());
    }

    @Test
    void inaccessibleLeadNeverReceivesAnActivity() {
        var activities = mock(LeadActivityRepository.class);
        UUID id = UUID.randomUUID();
        var service = new LeadService(identity,quota,null,null,leads,activities,null,null);
        assertThatThrownBy(() -> service.addActivity(actor,id,new TextInput("Note"))).isInstanceOf(ApiFailure.class);
        verify(leads).findByIdAndCompany_Id(id,actor.companyId());
        verifyNoInteractions(activities);
    }

    @Test
    void missingRecipientNotificationProducesNoAudit() {
        var notifications = mock(NotificationRepository.class);
        UUID id = UUID.randomUUID();
        var service = new ObservabilityService(identity,notifications,null,null,null);
        assertThatThrownBy(() -> service.read(actor,id)).isInstanceOf(ApiFailure.class);
        verify(notifications).findByIdAndUser_IdAndUser_Company_Id(id,actor.userId(),actor.companyId());
        verify(identity,never()).record(any(),any(),any(),any());
    }
}
