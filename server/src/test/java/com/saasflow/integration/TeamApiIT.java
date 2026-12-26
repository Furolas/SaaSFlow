package com.saasflow.integration;

import org.junit.jupiter.api.Test;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class TeamApiIT extends CrmApiFixture {
    @Test
    void membershipAndPlanChangesRespectTenantAndCapacity() throws Exception {
        String owner = owner(), foreign = owner(), employee = member(owner,"EMPLOYEE");
        String employeeId = userId(employee);
        var first = call("POST","/teams",owner,Map.of("name","Sales"),201);
        String path = "/teams/"+first.get("id").asText();
        call("POST","/teams",owner,Map.of("name"," SALES "),409);
        call("POST","/teams",owner,Map.of("name","Marketing"),201);
        assertThat(call("POST","/teams",owner,Map.of("name","Support"),409).get("code").asText()).isEqualTo("QUOTA_EXCEEDED");
        call("PUT","/subscription",owner,Map.of("planCode","PRO"),200);
        call("POST","/teams",owner,Map.of("name","Support"),201);
        call("PUT","/subscription",owner,Map.of("planCode","FREE"),409);
        call("GET",path,foreign,null,404);
        call("PUT",path,owner,Map.of("name","Inside Sales"),200);
        call("POST",path+"/members",owner,Map.of("userId",userId(foreign)),404);
        call("POST",path+"/members",owner,Map.of("userId",employeeId),201);
        call("POST",path+"/members",owner,Map.of("userId",employeeId),409);
        assertThat(call("GET",path+"/members",owner,null,200).get(0).get("id").asText()).isEqualTo(employeeId);
        call("DELETE",path+"/members/"+employeeId,owner,null,204);
        call("DELETE","/users/"+employeeId,owner,null,204);
        call("POST",path+"/members",owner,Map.of("userId",employeeId),400);
        call("POST",path+"/members",owner,Map.of("userId",userId(owner)),201);
        call("DELETE",path,owner,null,204);
        call("PUT","/subscription",owner,Map.of("planCode","FREE"),200);
        assertThat(call("GET","/teams",owner,null,200).get("totalElements").asInt()).isEqualTo(2);
    }
}
