package com.saasflow.repository;

import com.saasflow.domain.CustomerNote;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CustomerNoteRepository extends JpaRepository<CustomerNote, UUID> {
    List<CustomerNote> findAllByCustomer_Company_Id(UUID companyId);
    org.springframework.data.domain.Page<CustomerNote> findByCustomer_IdAndCustomer_Company_Id(UUID customerId,UUID companyId,org.springframework.data.domain.Pageable page);
    java.util.Optional<CustomerNote> findByIdAndCustomer_IdAndCustomer_Company_Id(UUID id,UUID customerId,UUID companyId);
    void deleteByCustomer_IdAndCustomer_Company_Id(UUID customerId,UUID companyId);
}
