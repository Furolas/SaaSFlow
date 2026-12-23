# SaaS CRM Database Design

## Architecture

This project follows a Multi-Tenant architecture.

Every company owns its own data.

## Core Tables

- companies
- profiles
- roles
- permissions
- role_permissions
- teams
- team_members

## CRM Tables

- customers
- leads

## System Tables

- subscriptions
- notifications
- audit_logs

## Relationships

companies
│
├── profiles
├── teams
├── customers
├── leads
├── notifications
└── audit_logs

profiles
│
└── roles

roles
│
└── role_permissions
        │
        └── permissions

teams
│
└── team_members