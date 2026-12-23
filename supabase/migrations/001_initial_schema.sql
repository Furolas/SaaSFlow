/*
|--------------------------------------------------------------------------
| SaaS CRM - Initial Database Schema
|--------------------------------------------------------------------------
| Version : 1.0.0
| Author  : Furkan & ChatGPT
|--------------------------------------------------------------------------
*/

-- ==========================================================
-- EXTENSIONS
-- ==========================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================================
-- ENUM TYPES
-- ==========================================================

CREATE TYPE company_plan AS ENUM (
    'free',
    'starter',
    'pro',
    'enterprise'
);

CREATE TYPE company_status AS ENUM (
    'active',
    'inactive',
    'suspended'
);

CREATE TYPE profile_status AS ENUM (
    'active',
    'inactive',
    'blocked'
);

CREATE TYPE lead_status AS ENUM (
    'new',
    'contacted',
    'qualified',
    'proposal',
    'won',
    'lost'
);

CREATE TYPE subscription_status AS ENUM (
    'trial',
    'active',
    'past_due',
    'cancelled'
);

CREATE TYPE notification_type AS ENUM (
    'info',
    'success',
    'warning',
    'error'
);

-- ==========================================================
-- COMMON TRIGGER FUNCTION
-- ==========================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- ==========================================================
-- TABLE: companies
-- ==========================================================

CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(255) NOT NULL,
    logo_url TEXT,

    plan company_plan NOT NULL DEFAULT 'free',
    status company_status NOT NULL DEFAULT 'active',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TRIGGER trg_companies_updated_at
BEFORE UPDATE ON public.companies
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: roles
-- ==========================================================

CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_roles_updated_at
BEFORE UPDATE ON public.roles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: profiles
-- ==========================================================

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    company_id UUID,

    role_id UUID
        REFERENCES public.roles(id)
        ON DELETE SET NULL,

    full_name VARCHAR(255),
    avatar_url TEXT,

    status profile_status NOT NULL DEFAULT 'active',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: permissions
-- ==========================================================

CREATE TABLE public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_permissions_updated_at
BEFORE UPDATE ON public.permissions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: role_permissions
-- ==========================================================

CREATE TABLE public.role_permissions (

    role_id UUID NOT NULL
        REFERENCES public.roles(id)
        ON DELETE CASCADE,

    permission_id UUID NOT NULL
        REFERENCES public.permissions(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (role_id, permission_id)
);

-- TABLE: teams
-- ==========================================================

CREATE TABLE public.teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id)
        ON DELETE CASCADE,

    name VARCHAR(255) NOT NULL,
    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    CONSTRAINT uq_team_name UNIQUE (company_id, name)
);

CREATE TRIGGER trg_teams_updated_at
BEFORE UPDATE ON public.teams
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: team_members
-- ==========================================================

CREATE TABLE public.team_members (
    team_id UUID NOT NULL
        REFERENCES public.teams(id)
        ON DELETE CASCADE,

    profile_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (team_id, profile_id)
);

-- ==========================================================
-- INDEXES
-- ==========================================================

CREATE INDEX idx_profiles_company_id
ON public.profiles(company_id);

CREATE INDEX idx_profiles_role_id
ON public.profiles(role_id);

CREATE INDEX idx_teams_company_id
ON public.teams(company_id);

CREATE INDEX idx_team_members_profile_id
ON public.team_members(profile_id);

-- ==========================================================
-- TABLE: customers
-- ==========================================================

CREATE TABLE public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id)
        ON DELETE CASCADE,

    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    company_name VARCHAR(255),

    notes TEXT,

    website TEXT,


    city VARCHAR(100),

    country VARCHAR(100),

    tax_number VARCHAR(100),

    created_by UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TRIGGER trg_customers_updated_at
BEFORE UPDATE ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: leads
-- ==========================================================

CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id)
        ON DELETE CASCADE,

    estimated_value NUMERIC(12,2),

    expected_close_date DATE,

    full_name VARCHAR(255) NOT NULL,

    email VARCHAR(255),

    phone VARCHAR(50),

    company_name VARCHAR(255),

    status lead_status NOT NULL DEFAULT 'new',

    source VARCHAR(100),

    notes TEXT,

    assigned_to UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    created_by UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT uq_leads_company_email
        UNIQUE (company_id, email)
);

CREATE TRIGGER trg_leads_updated_at
BEFORE UPDATE ON public.leads
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- CRM INDEXES
-- ==========================================================

CREATE INDEX idx_customers_company_id
ON public.customers(company_id);

CREATE INDEX idx_customers_email
ON public.customers(email);

CREATE INDEX idx_leads_company_id
ON public.leads(company_id);

CREATE INDEX idx_leads_status
ON public.leads(status);

CREATE INDEX idx_leads_assigned_to
ON public.leads(assigned_to);

-- ==========================================================
-- TABLE: subscriptions
-- ==========================================================

CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id)
        ON DELETE CASCADE,

    provider VARCHAR(50) NOT NULL DEFAULT 'stripe',

    external_id VARCHAR(255) UNIQUE,
    
    plan company_plan NOT NULL,

    cancel_at TIMESTAMPTZ,

    status subscription_status NOT NULL DEFAULT 'trial',

    current_period_start TIMESTAMPTZ,

    current_period_end TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_subscriptions_updated_at
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ==========================================================
-- TABLE: notifications
-- ==========================================================

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id)
        ON DELETE CASCADE,

    profile_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    message TEXT,

    type notification_type NOT NULL DEFAULT 'info',

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    read_at TIMESTAMPTZ,

    expires_at TIMESTAMPTZ,

    link TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);



-- ==========================================================
-- TABLE: audit_logs
-- ==========================================================

CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id)
        ON DELETE CASCADE,

    profile_id UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    action VARCHAR(100) NOT NULL,

    entity VARCHAR(100) NOT NULL,

    entity_id UUID,

    ip_address INET,

    user_agent TEXT,

    metadata JSONB,

    old_values JSONB,

    new_values JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()


);

-- ==========================================================
-- SYSTEM INDEXES
-- ==========================================================

CREATE INDEX idx_subscriptions_company_id
ON public.subscriptions(company_id);

CREATE INDEX idx_notifications_company_id
ON public.notifications(company_id);

CREATE INDEX idx_notifications_profile_id
ON public.notifications(profile_id);

CREATE INDEX idx_notifications_is_read
ON public.notifications(is_read);

CREATE INDEX idx_audit_logs_company_id
ON public.audit_logs(company_id);

CREATE INDEX idx_audit_logs_profile_id
ON public.audit_logs(profile_id);

CREATE INDEX idx_audit_logs_entity
ON public.audit_logs(entity);

CREATE INDEX idx_audit_logs_created_at
ON public.audit_logs(created_at);

CREATE INDEX idx_customers_created_by
ON public.customers(created_by);

CREATE INDEX idx_leads_created_by
ON public.leads(created_by);

CREATE INDEX idx_subscriptions_status
ON public.subscriptions(status);

CREATE INDEX idx_customers_company_name
ON public.customers(company_name);

CREATE INDEX idx_leads_company_name
ON public.leads(company_name);