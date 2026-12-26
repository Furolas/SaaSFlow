package com.saasflow.integration;

import org.junit.jupiter.api.Test;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class SubscriptionIT extends CrmApiFixture {
    @Test
    void freeUsageAndOwnerOnlySwitch() throws Exception {
        String owner = owner(), admin = member(owner,"ADMIN");
        var info = call("GET","/subscription",owner,null,200);
        assertThat(info.at("/quota/users/used").asInt()).isEqualTo(2);
        assertThat(info.at("/plan/code").asText()).isEqualTo("FREE");
        assertThat(call("GET","/plans",owner,null,200).size()).isEqualTo(2);
        call("PUT","/subscription",admin,Map.of("planCode","PRO"),403);
        call("PUT","/subscription",owner,Map.of("planCode","unknown"),400);
        var upgraded = call("PUT","/subscription",owner,Map.of("planCode","PRO"),200);
        assertThat(upgraded.at("/quota/customers/max").asInt()).isEqualTo(100);
    }
}
