-- ==========================================================
-- DEFAULT PERMISSIONS
-- ==========================================================

INSERT INTO public.permissions (name, description)
VALUES
    ('dashboard.view', 'Dashboard görüntüleme'),

    ('users.view', 'Çalışanları görüntüleme'),
    ('users.create', 'Çalışan oluşturma'),
    ('users.update', 'Çalışan güncelleme'),
    ('users.delete', 'Çalışan silme'),

    ('customers.view', 'Müşterileri görüntüleme'),
    ('customers.create', 'Müşteri oluşturma'),
    ('customers.update', 'Müşteri güncelleme'),
    ('customers.delete', 'Müşteri silme'),

    ('leads.view', 'Lead görüntüleme'),
    ('leads.create', 'Lead oluşturma'),
    ('leads.update', 'Lead güncelleme'),
    ('leads.delete', 'Lead silme'),

    ('teams.view', 'Takımları görüntüleme'),
    ('teams.manage', 'Takımları yönetme'),

    ('settings.manage', 'Ayarları yönetme')
ON CONFLICT (name) DO NOTHING;
-- ==========================================================
-- DEFAULT ROLES
-- ==========================================================

INSERT INTO public.roles (code, name, description)
VALUES
    ('OWNER', 'Owner', 'Platform Owner'),
    ('ADMIN', 'Admin', 'Company Administrator'),
    ('MANAGER', 'Manager', 'Team Manager'),
    ('EMPLOYEE', 'Employee', 'Employee'),
    ('VIEWER', 'Viewer', 'Read Only')
ON CONFLICT (code) DO NOTHING;