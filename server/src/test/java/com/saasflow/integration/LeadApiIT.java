package com.saasflow.integration;

import org.junit.jupiter.api.Test;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class LeadApiIT extends CrmApiFixture {
    @Test
    void transitionsAppendOnceAndValidateLinkedResources() throws Exception {
        String owner = owner(), foreign = owner(), employee = member(owner,"EMPLOYEE");
        String customer = customer(owner);
        var body = new HashMap<String,Object>(Map.of("title","Test Lead","customerId",customer,"estimatedValue",0,"status","NEW"));
        body.put("assignedUserId",userId(owner));
        call("POST","/leads",employee,body,403);
        body.put("assignedUserId",userId(foreign));
        call("POST","/leads",owner,body,404);
        body.put("assignedUserId",userId(employee));
        body.put("estimatedValue",-1);
        call("POST","/leads",employee,body,400);
        body.put("estimatedValue",0);
        body.put("customerId",customer(foreign));
        call("POST","/leads",employee,body,404);
        body.put("customerId",customer);
        var lead = call("POST","/leads",employee,body,201);
        String path = "/leads/"+lead.get("id").asText();
        call("DELETE","/customers/"+customer,owner,null,409);
        call("GET",path,foreign,null,404);
        call("PATCH",path+"/status",foreign,Map.of("status","LOST"),404);
        call("PATCH",path+"/status",owner,Map.of("status","OTHER"),400);
        for (String status : List.of("CONTACTED","QUALIFIED","PROPOSAL","WON","LOST","LOST"))
            call("PATCH",path+"/status",employee,Map.of("status",status),200);
        call("POST",path+"/activities",owner,Map.of("text",""),400);
        call("POST",path+"/activities",foreign,Map.of("text","x"),404);
        var note = call("POST",path+"/activities",employee,Map.of("text","x"),201);
        assertThat(note.get("type").asText()).isEqualTo("NOTE");
        assertThat(call("GET",path+"/activities",owner,null,200).get("totalElements").asInt()).isEqualTo(6);
        assertThat(call("GET","/leads?status=LOST",owner,null,200).get("totalElements").asInt()).isEqualTo(1);
        body.remove("assignedUserId");
        call("PUT",path,employee,body,200);
        call("DELETE","/users/"+userId(employee),owner,null,204);
        body.put("assignedUserId",lead.get("assignedUserId").asText());
        call("PUT",path,owner,body,400);
        assertThat(call("GET",path,owner,null,200).get("assignedUserId").isNull()).isTrue();
        call("DELETE",path,owner,null,204);
        call("DELETE","/customers/"+customer,owner,null,204);
    }
}
