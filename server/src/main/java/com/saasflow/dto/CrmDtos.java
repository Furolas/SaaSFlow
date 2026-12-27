package com.saasflow.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public final class CrmDtos {
    private CrmDtos() {}
    public enum LeadStatus { NEW, CONTACTED, QUALIFIED, PROPOSAL, WON, LOST }
    public enum Resource { users, customers, leads, teams }
    public record Limit(long used, int max) {}
    public record PlanView(String code,String name,int maxUsers,int maxCustomers,int maxLeads,int maxTeams) {}
    public record PlanChoice(@NotBlank String planCode) {}
    public record SubscriptionView(PlanView plan,Instant startedAt,Instant updatedAt,Map<Resource,Limit> quota) {}
    public record CustomerInput(@NotBlank @Size(min=3,max=150) String fullName,
                                @Email @Size(max=254) String email,@Size(min=10,max=20) String phone) {
        public CustomerInput {
            fullName = trim(fullName);
            email = email == null || email.isBlank() ? null : email.strip().toLowerCase(Locale.ROOT);
            phone = trim(phone);
        }
    }
    private static String trim(String s) { return s == null ? null : s.strip(); }
    public record CustomerView(UUID id,String fullName,String email,String phone,Instant createdAt,Instant updatedAt) {}
    public record TextInput(@NotBlank @Size(max=1000) String text) {}
    public record NoteView(UUID id,String text,UUID authorId,Instant createdAt) {}
    public record LeadInput(@NotBlank @Size(min=3,max=150) String title,@NotNull UUID customerId,UUID assignedUserId,
                            @NotNull @PositiveOrZero @Digits(integer=12,fraction=2) BigDecimal estimatedValue,@NotNull LeadStatus status) {
        public LeadInput { title = trim(title); }
    }
    public record StatusInput(@NotNull LeadStatus status) {}
    public record LeadView(UUID id,String title,UUID customerId,String customerName,UUID assignedUserId,
                           BigDecimal estimatedValue,String status,Instant createdAt,Instant updatedAt) {}
    public record ActivityView(UUID id,String type,String text,UUID authorId,Instant createdAt) {}
    public record TeamInput(@NotBlank @Size(min=3,max=100) String name) {
        public TeamInput { name = trim(name); }
    }
    public record MemberInput(@NotNull UUID userId) {}
    public record TeamView(UUID id,String name,Instant createdAt) {}
    public record NotificationView(UUID id,String title,String message,Instant readAt,Instant createdAt) {}
    public record AuditView(UUID id,UUID actorId,String action,String entityType,UUID entityId,Instant createdAt) {}
    public record Dashboard(long customers,long activeUsers,long teams,Map<LeadStatus,Long> leadsByStatus,Map<Resource,Limit> quota) {}
    public record ListPage<T>(List<T> items,int page,int size,long totalElements,int totalPages) {}
}
