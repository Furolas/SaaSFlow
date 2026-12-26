package com.saasflow.integration;

import org.junit.jupiter.api.Test;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class ObservabilityIT extends CrmApiFixture {
    @Test
    void assignmentAndStatusNotifyOnlyRecipientAndAuditSurvivesDeletion() throws Exception {
        String owner = owner(), foreign = owner(), viewer = member(owner,"VIEWER");
        String cid = customer(owner);
        String id = call("POST","/leads",owner,Map.of("title","Private lead","estimatedValue",42,"status","NEW",
                "customerId",cid,"assignedUserId",userId(viewer)),201).get("id").asText();
        call("PATCH","/leads/"+id+"/status",owner,Map.of("status","WON"),200);
        call("PATCH","/leads/"+id+"/status",owner,Map.of("status","WON"),200);
        call("POST","/customers",viewer,Map.of("fullName","Forbidden customer"),403);
        call("POST","/customers",owner,Map.of("fullName","Rejected input","companyId",userId(foreign)),400);
        var dash = call("GET","/dashboard",viewer,null,200);
        assertThat(dash.get("leadsByStatus").size()).isEqualTo(6);
        assertThat(dash.at("/leadsByStatus/WON").asInt()).isEqualTo(1);
        assertThat(dash.at("/leadsByStatus/NEW").asInt()).isZero();
        assertThat(dash.at("/quota/leads/used").asInt()).isEqualTo(1);
        assertThat(call("GET","/dashboard",foreign,null,200).get("customers").asInt()).isZero();
        var feed = call("GET","/notifications",viewer,null,200);
        assertThat(feed.get("totalElements").asInt()).isEqualTo(2);
        String read = "/notifications/"+feed.at("/items/0/id").asText()+"/read";
        call("PATCH",read,owner,null,404);
        call("PATCH",read,foreign,null,404);
        assertThat(call("PATCH",read,viewer,null,200).get("readAt").isTextual()).isTrue();
        call("PATCH","/notifications/read-all",viewer,null,204);
        for (var n : call("GET","/notifications",viewer,null,200).get("items")) assertThat(n.get("readAt").isTextual()).isTrue();
        call("GET","/audit-logs",viewer,null,403);
        var before = call("GET","/audit-logs",owner,null,200).get("totalElements");
        call("DELETE","/customers/"+cid,owner,null,409);
        assertThat(call("GET","/audit-logs",owner,null,200).get("totalElements")).isEqualTo(before);
        call("DELETE","/leads/"+id,owner,null,204);
        var entry = call("GET","/audit-logs?size=1",owner,null,200).at("/items/0");
        assertThat(entry.get("action").asText()).isEqualTo("DELETE");
        assertThat(entry.get("entityId").asText()).isEqualTo(id);
        assertThat(call("GET","/audit-logs",foreign,null,200).get("totalElements").asInt()).isEqualTo(1);
    }
}
