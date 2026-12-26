package com.saasflow.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;

public final class IdentityDtos {
    private IdentityDtos() {
    }

    public record Register(@NotBlank @Size(min = 3, max = 100) String companyName,
            @NotBlank @Size(min = 3, max = 150) String fullName,
            @NotBlank @Email @Size(max = 254) String email, @NotNull String password) {
    }

    public record Login(@NotBlank String email, @NotNull String password) {
    }

    public record Rename(@NotBlank @Size(min = 3, max = 150) String fullName) {
    }

    public record CreateUser(@NotBlank @Size(min = 3, max = 150) String fullName,
            @NotBlank @Email @Size(max = 254) String email, @NotNull String password,
            @NotBlank String roleCode) {
    }

    public record UpdateUser(@NotBlank @Size(min = 3, max = 150) String fullName,
            @NotBlank String roleCode, @NotNull Boolean active) {
    }

    public record Grants(@NotNull Set<@NotBlank String> permissionCodes) {
    }

    public record Profile(UUID id, UUID companyId, String companyName, String fullName,
            String email, String role, List<String> permissions) {
    }

    public record Session(String accessToken, long expiresIn, Profile user) {
    }

    public record CompanyView(UUID id, String name, Instant createdAt) {
    }

    public record UserView(UUID id, String fullName, String email, String role, boolean active, Instant createdAt) {
    }

    public record RoleView(UUID id, String code, String name, List<String> permissionCodes) {
    }

    public record PermissionView(String code, String description) {
    }

    public record Users(List<UserView> items, int page, int size, long totalElements, int totalPages) {
    }
}
