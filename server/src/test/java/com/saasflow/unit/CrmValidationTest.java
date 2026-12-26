package com.saasflow.unit;

import com.saasflow.dto.CrmDtos.*;
import jakarta.validation.*;
import java.math.BigDecimal;
import java.util.UUID;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.assertj.core.api.Assertions.assertThat;

class CrmValidationTest {
    static ValidatorFactory factory;
    static Validator validator;
    @BeforeAll static void initialize() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }
    @AfterAll static void close() { factory.close(); }

    @ParameterizedTest
    @CsvSource({"0,false","2,false","3,true","4,true","149,true","150,true","151,false"})
    void customerNameLimits(int length, boolean valid) {
        assertThat(validator.validate(new CustomerInput("x".repeat(length),null,null)).isEmpty()).isEqualTo(valid);
    }
    @ParameterizedTest
    @CsvSource({"9,false","10,true","20,true","21,false"})
    void phoneLimits(int length, boolean valid) {
        assertThat(validator.validate(new CustomerInput("Customer",null,"1".repeat(length))).isEmpty()).isEqualTo(valid);
    }
    @ParameterizedTest
    @CsvSource({"0,false","1,true","1000,true","1001,false"})
    void noteAndActivityLimits(int length, boolean valid) {
        assertThat(validator.validate(new TextInput("x".repeat(length))).isEmpty()).isEqualTo(valid);
    }
    @ParameterizedTest
    @CsvSource({"2,false","3,true","100,true","101,false"})
    void teamNameLimits(int length, boolean valid) {
        assertThat(validator.validate(new TeamInput("x".repeat(length))).isEmpty()).isEqualTo(valid);
    }
    @ParameterizedTest
    @CsvSource({"NEW,-0.01,false","CONTACTED,0,true","QUALIFIED,1.23,true","PROPOSAL,0.001,false",
                "WON,999999999999.99,true","LOST,1000000000000,false"})
    void leadStatusAndPriceLimits(LeadStatus status, BigDecimal amount, boolean valid) {
        assertThat(validator.validate(new LeadInput("New Lead",UUID.randomUUID(),null,amount,status)).isEmpty()).isEqualTo(valid);
    }
}
