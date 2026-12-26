package com.saasflow.integration;

import org.junit.jupiter.api.Test;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class CrmQuotaIT extends CrmApiFixture {
    @Test
    void customerAndLeadCreationStopAtFreeLimitsWithoutExtraAudit() throws Exception {
        String owner = owner(), cid = null;
        for (int i = 0; i < 20; i++) cid = customer(owner);
        var body = Map.of("title","Quota lead","status","NEW","estimatedValue",0,"customerId",cid);
        for (int i = 0; i < 10; i++) call("POST","/leads",owner,body,201);
        var before = call("GET","/audit-logs",owner,null,200).get("totalElements");
        assertThat(call("POST","/customers",owner,Map.of("fullName","Extra customer"),409).get("code").asText()).isEqualTo("QUOTA_EXCEEDED");
        assertThat(call("POST","/leads",owner,body,409).get("code").asText()).isEqualTo("QUOTA_EXCEEDED");
        assertThat(call("GET","/audit-logs",owner,null,200).get("totalElements")).isEqualTo(before);
        var usage = call("GET","/dashboard",owner,null,200);
        assertThat(usage.at("/quota/customers/used").asInt()).isEqualTo(20);
        assertThat(usage.at("/quota/leads/used").asInt()).isEqualTo(10);
    }
}
