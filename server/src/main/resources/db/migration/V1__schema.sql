create table companies (
    id uuid primary key,
    name varchar(100) not null,
    created_at timestamptz not null,
    check (trim(name) <> '')
);

create table roles (
    id uuid primary key,
    company_id uuid not null references companies(id),
    code varchar(20) not null,
    name varchar(50) not null,
    unique (company_id,code),
    unique (company_id,id),
    check (code in ('OWNER','ADMIN','EMPLOYEE','VIEWER'))
);

create table permissions (
    id uuid primary key,
    code varchar(80) not null,
    description varchar(255) not null,
    unique (code)
);

create table users (
    id uuid primary key,
    company_id uuid not null references companies(id),
    role_id uuid not null references roles(id),
    full_name varchar(150) not null,
    email varchar(254) not null,
    password_hash varchar(255) not null,
    active boolean not null,
    token_version bigint not null default 0,
    created_at timestamptz not null,
    unique (email),
    unique (company_id,id),
    foreign key (company_id,role_id) references roles(company_id,id),
    check (email = lower(trim(email)))
);

create table role_permissions (
    role_id uuid not null references roles(id),
    permission_id uuid not null references permissions(id),
    primary key (role_id, permission_id)
);

create table customers (
    id uuid primary key,
    company_id uuid not null references companies(id),
    full_name varchar(150) not null,
    email varchar(254),
    phone varchar(20),
    created_at timestamptz not null,
    updated_at timestamptz not null,
    unique (company_id,email),
    unique (company_id,id),
    check (email = lower(trim(email)))
);

create table customer_notes (
    id uuid primary key,
    customer_id uuid not null references customers(id) on delete cascade,
    author_user_id uuid not null references users(id),
    text varchar(1000) not null,
    created_at timestamptz not null
);

create table leads (
    id uuid primary key,
    company_id uuid not null references companies(id),
    customer_id uuid not null references customers(id),
    assigned_user_id uuid references users(id),
    title varchar(150) not null,
    estimated_value numeric(14,2) not null,
    status varchar(20) not null,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    foreign key (company_id,customer_id) references customers(company_id,id),
    foreign key (company_id,assigned_user_id) references users(company_id,id),
    check (estimated_value >= 0),
    check (status in ('NEW','CONTACTED','QUALIFIED','PROPOSAL','WON','LOST'))
);

create table lead_activities (
    id uuid primary key,
    lead_id uuid not null references leads(id) on delete cascade,
    author_user_id uuid not null references users(id),
    type varchar(20) not null,
    text varchar(1000) not null,
    created_at timestamptz not null,
    check (type in ('NOTE','STATUS_CHANGE'))
);

create table teams (
    id uuid primary key,
    company_id uuid not null references companies(id),
    name varchar(100) not null,
    normalized_name varchar(100) not null,
    created_at timestamptz not null,
    unique (company_id,normalized_name),
    check (normalized_name = lower(trim(name)))
);

create table team_members (
    team_id uuid not null references teams(id) on delete cascade,
    user_id uuid not null references users(id),
    joined_at timestamptz not null,
    primary key (team_id, user_id)
);

create table plans (
    id uuid primary key,
    code varchar(20) not null,
    name varchar(50) not null,
    max_users integer not null,
    max_customers integer not null,
    max_leads integer not null,
    max_teams integer not null,
    unique (code),
    check (max_users > 0 and max_customers > 0 and max_leads > 0 and max_teams > 0)
);

create table subscriptions (
    id uuid primary key,
    company_id uuid not null references companies(id),
    plan_id uuid not null references plans(id),
    started_at timestamptz not null,
    updated_at timestamptz not null,
    unique (company_id)
);

create table notifications (
    id uuid primary key,
    user_id uuid not null references users(id),
    title varchar(150) not null,
    message varchar(500) not null,
    read_at timestamptz,
    created_at timestamptz not null
);

create table audit_logs (
    id uuid primary key,
    company_id uuid not null references companies(id),
    actor_user_id uuid not null references users(id),
    action varchar(30) not null,
    entity_type varchar(50) not null,
    entity_id uuid,
    created_at timestamptz not null,
    foreign key (company_id,actor_user_id) references users(company_id,id)
);

create index leads_company_status_idx on leads(company_id, status);
create index customer_notes_customer_idx on customer_notes(customer_id);
create index lead_activities_lead_idx on lead_activities(lead_id);
create index notifications_user_idx on notifications(user_id);
create index audit_logs_company_time_idx on audit_logs(company_id, created_at);
