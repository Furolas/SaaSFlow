package com.saasflow.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "plans", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"code"})
})
public class Plan {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "code", length = 20, nullable = false)
    private String code;

    @Column(name = "name", length = 50, nullable = false)
    private String name;

    @Column(name = "max_users", nullable = false)
    private int maxUsers;

    @Column(name = "max_customers", nullable = false)
    private int maxCustomers;

    @Column(name = "max_leads", nullable = false)
    private int maxLeads;

    @Column(name = "max_teams", nullable = false)
    private int maxTeams;

    public UUID getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getMaxUsers() {
        return maxUsers;
    }

    public void setMaxUsers(int maxUsers) {
        this.maxUsers = maxUsers;
    }

    public int getMaxCustomers() {
        return maxCustomers;
    }

    public void setMaxCustomers(int maxCustomers) {
        this.maxCustomers = maxCustomers;
    }

    public int getMaxLeads() {
        return maxLeads;
    }

    public void setMaxLeads(int maxLeads) {
        this.maxLeads = maxLeads;
    }

    public int getMaxTeams() {
        return maxTeams;
    }

    public void setMaxTeams(int maxTeams) {
        this.maxTeams = maxTeams;
    }
}
