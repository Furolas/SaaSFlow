package com.saasflow.integration;

import org.junit.jupiter.api.Test;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class CustomerApiIT extends CrmApiFixture {
    @Test
    void duplicateEmailOnUpdateRollsBackNameAndAudit() throws Exception {
        String token = owner();
        call("POST", "/customers", token, Map.of("fullName", "First Customer", "email", "first@example.test"), 201);
        String path = "/customers/" + customer(token);
        var original = call("GET", path, token, null, 200);
        var auditCount = call("GET", "/audit-logs", token, null, 200).get("totalElements");

        call("PUT", path, token, Map.of("fullName", "Changed Customer", "email", "FIRST@example.test"), 409);

        assertThat(call("GET", path, token, null, 200)).isEqualTo(original);
        assertThat(call("GET", "/audit-logs", token, null, 200).get("totalElements")).isEqualTo(auditCount);
    }

    @Test
    void searchAndMutationsAreTenantScoped() throws Exception {
        String a = owner(), b = owner();
        var body = Map.of("fullName"," Alpha Customer ","email","INFO@example.test");
        var c = call("POST","/customers",a,body,201);
        assertThat(c.get("email").asText()).isEqualTo("info@example.test");
        String path = "/customers/"+c.get("id").asText();
        call("POST","/customers",a,body,409);
        call("POST","/customers",b,body,201);
        for (String invalid : List.of(" ","ab","x".repeat(151))) call("POST","/customers",a,Map.of("fullName",invalid),400);
        call("POST","/customers",a,Map.of("fullName","Valid Name","email","invalid"),400);
        call("GET",path,b,null,404);
        call("PUT",path,b,body,404);
        call("DELETE",path,b,null,404);
        assertThat(call("GET","/customers?search=INFO&size=1",a,null,200).get("totalElements").asInt()).isEqualTo(1);
        call("GET","/customers?size=101",a,null,400);
        call("PUT",path,a,Map.of("fullName","a".repeat(150)),200);
        call("DELETE",path,a,null,204);
        call("GET",path,a,null,404);
    }
    @Test
    void notesRequireCorrectParentAndAuthorOrManager() throws Exception {
        String a = owner(), employee = member(a,"EMPLOYEE"), b = owner();
        String path = "/customers/"+customer(a)+"/notes";
        for (String invalid : List.of("","x".repeat(1001))) call("POST",path,a,Map.of("text",invalid),400);
        var note = call("POST",path,a,Map.of("text","x".repeat(1000)),201);
        String suffix = "/"+note.get("id").asText();
        call("GET",path,b,null,404);
        call("DELETE",path+suffix,employee,null,403);
        call("DELETE","/customers/"+customer(a)+"/notes"+suffix,a,null,404);
        assertThat(call("GET",path,employee,null,200).get("totalElements").asInt()).isEqualTo(1);
        call("DELETE",path+suffix,a,null,204);
        var own = call("POST",path,employee,Map.of("text","Employee note"),201);
        call("DELETE",path+"/"+own.get("id").asText(),employee,null,204);
        call("POST",path,employee,Map.of("text","Cascaded note"),201);
        call("DELETE",path.substring(0,path.length()-"/notes".length()),a,null,204);
        call("GET",path,a,null,404);
    }
}
