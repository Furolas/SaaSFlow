package com.saasflow.repository;

import com.saasflow.domain.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    List<Notification> findAllByUser_Id(UUID userId);
    org.springframework.data.domain.Page<Notification> findByUser_IdAndUser_Company_Id(UUID user,UUID company,org.springframework.data.domain.Pageable page);
    java.util.Optional<Notification> findByIdAndUser_IdAndUser_Company_Id(UUID id,UUID user,UUID company);
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("update Notification n set n.readAt = :now where n.user.id = :user and n.readAt is null and n.user.id in (select u.id from User u where u.company.id = :company)")
    int markAll(UUID user,UUID company,java.time.Instant now);
}
