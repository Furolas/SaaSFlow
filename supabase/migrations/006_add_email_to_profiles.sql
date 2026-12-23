ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS email VARCHAR(320);

UPDATE public.profiles AS profile
SET email = auth_user.email
FROM auth.users AS auth_user
WHERE profile.id = auth_user.id
  AND profile.email IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_profiles_company_email
ON public.profiles (
    company_id,
    LOWER(email)
)
WHERE email IS NOT NULL
  AND deleted_at IS NULL;