import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);

const userId = "61197180-6ed9-4b16-80cc-becd5748e452";

const { data, error } = await supabase.auth.admin.updateUserById(userId, {
  password: "Test123456!",
});

if (error) {
  console.error(error);
  process.exit(1);
}

console.log("Şifre güncellendi:", data.user.email);
