-- ==========================================================
-- PROFILES RLS POLICIES
-- ==========================================================

-- Çalışan sadece kendi profilini okuyabilir
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    auth.uid() = id
);

-- Çalışan sadece kendi profilini güncelleyebilir
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
    auth.uid() = id
)
WITH CHECK (
    auth.uid() = id
);