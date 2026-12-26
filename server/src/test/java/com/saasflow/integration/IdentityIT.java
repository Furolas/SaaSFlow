package com.saasflow.integration;

import com.fasterxml.jackson.databind.*;
import com.saasflow.repository.CompanyRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.HttpMethod;
import java.util.*;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Sql(scripts="/db/migration/V2__catalog_and_plans.sql", executionPhase=Sql.ExecutionPhase.BEFORE_TEST_CLASS)
class IdentityIT {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired CompanyRepository companies;
    @Autowired org.springframework.security.oauth2.jwt.JwtEncoder encoder;
    private static final String PASSWORD = "fixture-password";

    JsonNode call(String method,String path,String token,Object body,int expected) throws Exception {
        var req = request(HttpMethod.valueOf(method),"/api/v1"+path);
        if (token != null) req.header("Authorization","Bearer "+token);
        if (body != null) req.contentType("application/json").content(json.writeValueAsBytes(body));
        var res = mvc.perform(req).andExpect(status().is(expected)).andReturn().getResponse();
        return json.readTree(res.getContentAsByteArray());
    }
    Map<String,String> registration(String email) {
        return Map.of("companyName","Test Company","fullName","Owner Name","email",email,"password",PASSWORD);
    }
    JsonNode register(String email) throws Exception { return call("POST","/auth/register",null,registration(email),201); }
    String token(JsonNode session) { return session.get("accessToken").asText(); }

    @Test
    void rejectsExpiredAndWrongIssuerSessionsForAnActiveUser() throws Exception {
        var session = register("jwt@example.test");
        var now = java.time.Instant.now();
        var header = org.springframework.security.oauth2.jwt.JwsHeader
                .with(org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256).build();
        for (String issuer : List.of("saasflow", "unrelated")) {
            var claims = org.springframework.security.oauth2.jwt.JwtClaimsSet.builder()
                    .subject(session.at("/user/id").asText()).issuer(issuer).claim("version",0)
                    .issuedAt(now.minusSeconds(3600))
                    .expiresAt(issuer.equals("saasflow") ? now.minusSeconds(300) : now.plusSeconds(300)).build();
            String jwt = encoder.encode(org.springframework.security.oauth2.jwt.JwtEncoderParameters
                    .from(header,claims)).getTokenValue();
            call("GET","/auth/me",jwt,null,401);
        }
    }
    JsonNode create(String owner,String email,String role,int expected) throws Exception {
        return call("POST","/users",owner,Map.of("fullName","Test User","email",email,"password",PASSWORD,"roleCode",role),expected);
    }
    @Test
    void registrationIsAtomicAndLogoutRevokesEverySession() throws Exception {
        String address = "OWNER@example.test";
        var session = register(address);
        String jwt = token(session);
        assertThat(session.at("/user/email").asText()).isEqualTo("owner@example.test");
        assertThat(session.at("/user/permissions").size()).isEqualTo(35);
        assertThat(call("GET","/roles",jwt,null,200).size()).isEqualTo(4);
        assertThat(call("GET","/permissions",jwt,null,200).size()).isEqualTo(35);
        assertThat(call("GET","/company",jwt,null,200).get("id")).isEqualTo(session.at("/user/companyId"));
        long count = companies.count();
        call("POST","/auth/register",null,registration("owner@example.test"),409);
        assertThat(companies.count()).isEqualTo(count);
        call("POST","/auth/login",null,Map.of("email",address,"password","wrong-password"),401);
        String other = token(call("POST","/auth/login",null,Map.of("email",address,"password",PASSWORD),200));
        call("PATCH","/auth/me",jwt,Map.of("fullName","Changed Name"),200);
        call("PATCH","/auth/me",jwt,Map.of("fullName","Changed Name","role","OWNER"),400);
        call("POST","/auth/logout",jwt,null,204);
        call("GET","/auth/me",jwt,null,401);
        call("GET","/auth/me",other,null,401);
        call("GET","/company",null,null,401);
    }
    @Test
    void tenantLookupsHierarchyAndQuotaApplyToEveryWrite() throws Exception {
        var first = register("first@example.test");
        var second = register("second@example.test");
        String owner = token(first), foreign = second.at("/user/id").asText();
        var change = Map.of("fullName","Updated User","active",true,"roleCode","VIEWER");
        call("GET","/users/"+foreign,owner,null,404);
        call("PUT","/users/"+foreign,owner,change,404);
        call("DELETE","/users/"+foreign,owner,null,404);
        call("DELETE","/users/"+first.at("/user/id").asText(),owner,null,403);
        create(owner,"reserved@example.test","OWNER",403);
        var admin = create(owner,"admin@example.test","ADMIN",201);
        String adminJwt = token(call("POST","/auth/login",null,Map.of("email","admin@example.test","password",PASSWORD),200));
        create(adminJwt,"peer@example.test","ADMIN",403);
        var viewer = create(adminJwt,"viewer@example.test","VIEWER",201);
        String viewerJwt = token(call("POST","/auth/login",null,Map.of("email","viewer@example.test","password",PASSWORD),200));
        call("GET","/users",viewerJwt,null,403);
        assertThat(create(owner,"limit@example.test","VIEWER",409).get("code").asText()).isEqualTo("QUOTA_EXCEEDED");
        call("DELETE","/users/"+viewer.get("id").asText(),adminJwt,null,204);
        call("GET","/auth/me",viewerJwt,null,401);
        call("POST","/auth/login",null,Map.of("email","viewer@example.test","password",PASSWORD),401);
        create(owner,"replacement@example.test","VIEWER",201);
        call("PUT","/users/"+viewer.get("id").asText(),owner,change,409);
        call("PUT","/users/"+admin.get("id").asText(),owner,change,200);
        call("GET","/auth/me",adminJwt,null,401);
        assertThat(call("GET","/users?page=0&size=1",owner,null,200).get("totalElements").asInt()).isEqualTo(4);
    }
    @Test
    void permissionEditsRespectTenantAndCeilingAndApplyToExistingSession() throws Exception {
        String owner = token(register("matrix@example.test"));
        String other = token(register("other@example.test"));
        create(owner,"member@example.test","VIEWER",201);
        String viewer = token(call("POST","/auth/login",null,Map.of("email","member@example.test","password",PASSWORD),200));
        var roles = call("GET","/roles",owner,null,200);
        var role = roles.findParents("code").stream().filter(r -> r.get("code").asText().equals("VIEWER")).findFirst().orElseThrow();
        String path = "/roles/"+role.get("id").asText()+"/permissions";
        var mandatory = List.of("profile.read","profile.update","notifications.read","notifications.update");
        call("GET","/company",viewer,null,200);
        call("PUT",path,other,Map.of("permissionCodes",mandatory),404);
        call("PUT",path,owner,Map.of("permissionCodes",List.of()),403);
        var excess = new ArrayList<>(mandatory);
        excess.add("users.create");
        call("PUT",path,owner,Map.of("permissionCodes",excess),403);
        call("PUT",path,owner,Map.of("permissionCodes",mandatory),200);
        call("GET","/company",viewer,null,403);
        call("GET","/auth/me",viewer,null,200);
    }
}
