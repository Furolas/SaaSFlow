package com.saasflow.unit;

import java.util.UUID;
import com.saasflow.domain.*;
import com.saasflow.repository.*;
import com.saasflow.service.UserQuota;
import com.saasflow.exception.ApiFailure;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import static org.mockito.Mockito.*;
import static org.assertj.core.api.Assertions.*;

class UserQuotaTest {
    @ParameterizedTest
    @ValueSource(ints={2,3,4})
    void checksActiveUsersAgainstTenantPlan(int active) {
        var users = mock(UserRepository.class);
        var subscriptions = mock(SubscriptionRepository.class);
        UUID tenant = UUID.randomUUID();
        var plan = new Plan();
        plan.setMaxUsers(3);
        var subscription = new Subscription();
        subscription.setPlan(plan);
        when(subscriptions.findByCompany_Id(tenant)).thenReturn(subscription);
        when(users.countByCompany_IdAndActiveTrue(tenant)).thenReturn((long)active);
        var quota = new UserQuota(subscriptions,users);

        if (active < 3) assertThatCode(() -> quota.requireAvailable(tenant)).doesNotThrowAnyException();
        else assertThatThrownBy(() -> quota.requireAvailable(tenant)).isInstanceOf(ApiFailure.class)
                .hasMessage("Active user limit reached");
        verify(users).countByCompany_IdAndActiveTrue(tenant);
    }
}
