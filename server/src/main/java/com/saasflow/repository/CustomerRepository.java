package com.saasflow.repository;

import com.saasflow.domain.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {
    List<Customer> findAllByCompany_Id(UUID companyId);
    long countByCompany_Id(UUID id);
    java.util.Optional<Customer> findByIdAndCompany_Id(UUID id, UUID companyId);
    @org.springframework.data.jpa.repository.Query("select c from Customer c where c.company.id = :company and (:term = '' or locate(:term, lower(c.fullName)) > 0 or locate(:term, lower(c.email)) > 0)")
    org.springframework.data.domain.Page<Customer> search(UUID company,String term,org.springframework.data.domain.Pageable pageable);
}
