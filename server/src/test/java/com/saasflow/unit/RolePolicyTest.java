package com.saasflow.unit;

import com.saasflow.security.RolePolicy;
import com.saasflow.service.IdentityService;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.assertj.core.api.Assertions.assertThat;

class RolePolicyTest {
    @ParameterizedTest
    @CsvSource({"OWNER,roles.update,true","ADMIN,roles.update,false","ADMIN,subscription.update,false",
                "ADMIN,users.create,true","EMPLOYEE,customers.create,true","EMPLOYEE,users.update,false",
                "VIEWER,customers.create,false","VIEWER,company.read,true"})
    void enforcesPermissionCeilings(String role,String permission,boolean allowed) {
        assertThat(RolePolicy.allows(role,permission)).isEqualTo(allowed);
    }
    @ParameterizedTest
    @CsvSource({"7,false","8,true","72,true","73,false"})
    void measuresPasswordInUtf8Bytes(int length,boolean allowed) {
        assertThat(IdentityService.validPassword("é"+"a".repeat(length-2))).isEqualTo(allowed);
    }
}
