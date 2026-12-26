package com.saasflow.security;

import java.util.Set;

public final class RolePolicy {
    public static final Set<String> SELF = Set.of("notifications.read", "notifications.update", "profile.read", "profile.update");
    public static final Set<String> ROLES = Set.of("OWNER","ADMIN","EMPLOYEE","VIEWER");
    private static final Set<String> READ = Set.of("company.read","dashboard.read","customers.read","leads.read","notes.read","activities.read");
    private static final Set<String> WRITE = Set.of("customers.create","customers.update","leads.create","leads.update","notes.create","notes.delete","activities.create");
    private RolePolicy() {}
    // Callers supply codes from the persisted permission catalog.
    public static boolean allows(String role, String permission) {
        return switch (role) {
            case "OWNER" -> true;
            case "ADMIN" -> !Set.of("roles.update","subscription.update").contains(permission);
            case "EMPLOYEE" -> SELF.contains(permission) || READ.contains(permission) || WRITE.contains(permission);
            case "VIEWER" -> SELF.contains(permission) || READ.contains(permission);
            default -> false;
        };
    }
    public static boolean manages(String actor, String target) {
        return ROLES.contains(target) && switch (actor) {
            case "OWNER" -> !target.equals("OWNER");
            case "ADMIN" -> target.equals("EMPLOYEE") || target.equals("VIEWER");
            default -> false;
        };
    }
}
