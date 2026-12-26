package com.saasflow.integration;

import com.fasterxml.jackson.databind.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.HttpMethod;
import java.util.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties="spring.application.name=crm-integration")
@ActiveProfiles("test")
@AutoConfigureMockMvc
@DirtiesContext(classMode=DirtiesContext.ClassMode.AFTER_CLASS)
@Sql(scripts="/db/migration/V2__catalog_and_plans.sql",executionPhase=Sql.ExecutionPhase.BEFORE_TEST_CLASS)
abstract class CrmApiFixture {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    JsonNode call(String method,String path,String token,Object body,int expected) throws Exception {
        var req = request(HttpMethod.valueOf(method),"/api/v1"+path);
        if (token != null) req.header("Authorization","Bearer "+token);
        if (body != null) req.contentType("application/json").content(json.writeValueAsBytes(body));
        var res = mvc.perform(req).andExpect(status().is(expected)).andReturn().getResponse();
        return json.readTree(res.getContentAsByteArray());
    }
    String owner() throws Exception {
        return call("POST","/auth/register",null,Map.of("companyName","Fixture Company","fullName","Test Owner",
                "email",UUID.randomUUID()+"@example.test","password","test-password"),201).get("accessToken").asText();
    }
    String member(String owner,String role) throws Exception {
        String email = UUID.randomUUID()+"@example.test";
        call("POST","/users",owner,Map.of("roleCode",role,"fullName","Test Member","email",email,"password","test-password"),201);
        return call("POST","/auth/login",null,Map.of("email",email,"password","test-password"),200).get("accessToken").asText();
    }
    String userId(String token) throws Exception { return call("GET","/auth/me",token,null,200).get("id").asText(); }
    String customer(String token) throws Exception {
        return call("POST","/customers",token,Map.of("fullName","Test Customer"),201).get("id").asText();
    }
}
