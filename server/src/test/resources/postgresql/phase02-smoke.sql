-- Run with psql -v ON_ERROR_STOP=1 on a dedicated migrated test database.
begin;
do $$
declare
    first_company uuid := gen_random_uuid();
    second_company uuid := gen_random_uuid();
    first_role uuid := gen_random_uuid();
    first_customer uuid := gen_random_uuid();
begin
    if (select count(*) from pg_tables where schemaname = current_schema()
            and tablename <> 'flyway_schema_history') <> 15
        or (select count(*) from permissions) <> 35
        or (select count(*) from plans) <> 2
        or not exists (select 1 from plans where (code, max_users, max_customers, max_leads, max_teams)
            = ('FREE', 3, 20, 10, 2))
        or not exists (select 1 from plans where (code, max_users, max_customers, max_leads, max_teams)
            = ('PRO', 10, 100, 50, 10)) then
        raise exception 'Unexpected schema or catalog';
    end if;
    insert into companies values (first_company, 'First tenant', now()),
                                 (second_company, 'Second tenant', now());
    insert into roles (id, company_id, code, name)
        values (first_role, first_company, 'OWNER', 'Owner');
    begin
        insert into users (id, company_id, role_id, full_name, email, password_hash, active, created_at)
            values (gen_random_uuid(), second_company, first_role, 'Test user', 'user@example.test', 'fixture', true, now());
        raise exception 'Foreign tenant role was accepted';
    exception when foreign_key_violation then null;
    end;

    insert into customers (id, company_id, full_name, email, created_at, updated_at)
        values (first_customer, first_company, 'First customer', 'shared@example.test', now(), now()),
               (gen_random_uuid(), second_company, 'Second customer', 'shared@example.test', now(), now());
    begin
        insert into customers (id, company_id, full_name, email, created_at, updated_at)
            values (gen_random_uuid(), first_company, 'Duplicate', 'shared@example.test', now(), now());
        raise exception 'Duplicate email was accepted';
    exception when unique_violation then null;
    end;
    begin
        insert into leads (id, company_id, customer_id, title, estimated_value, status, created_at, updated_at)
            values (gen_random_uuid(), second_company, first_customer, 'Test lead', 0, 'NEW', now(), now());
        raise exception 'Foreign tenant customer was accepted';
    exception when foreign_key_violation then null;
    end;
end;
$$;
rollback;
