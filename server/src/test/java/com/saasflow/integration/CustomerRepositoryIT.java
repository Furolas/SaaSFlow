package com.saasflow.integration;

import com.saasflow.domain.Company;
import com.saasflow.domain.Customer;
import com.saasflow.repository.CompanyRepository;
import com.saasflow.repository.CustomerRepository;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class CustomerRepositoryIT {
    @Autowired CompanyRepository companies;
    @Autowired CustomerRepository customers;
    @Autowired EntityManager entityManager;

    @Test
    void tenantLookupReturnsOnlyItsCustomerEvenWhenAnotherTenantUsesSameEmail() {
        Company first = company("First");
        Company second = company("Second");
        Customer expected = customer(first, "shared@example.test");
        customer(second, "shared@example.test");
        entityManager.clear();

        assertThat(customers.findAllByCompany_Id(first.getId()))
                .extracting(Customer::getId).containsExactly(expected.getId());
    }

    @Test
    void rejectsDuplicateEmailWithinCompany() {
        Company company = company("Example");
        customer(company, "duplicate@example.test");

        assertThatThrownBy(() -> customer(company, "duplicate@example.test"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void allowsMultipleCustomersWithoutEmailInSameCompany() {
        Company company = company("Example");
        customer(company, null);
        customer(company, null);
        entityManager.clear();

        assertThat(customers.findAllByCompany_Id(company.getId())).hasSize(2);
    }

    private Company company(String name) {
        Company company = new Company();
        company.setName(name);
        company.setCreatedAt(Instant.now());
        return companies.saveAndFlush(company);
    }

    private Customer customer(Company company, String email) {
        Customer customer = new Customer();
        customer.setCompany(company);
        customer.setFullName("Test Customer");
        customer.setEmail(email);
        Instant now = Instant.now();
        customer.setCreatedAt(now);
        customer.setUpdatedAt(now);
        return customers.saveAndFlush(customer);
    }
}
