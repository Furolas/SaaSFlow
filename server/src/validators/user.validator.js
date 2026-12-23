import { z } from "zod";

export const createUserSchema = z.object({
  email: z
    .string({
      required_error: "E-posta adresi zorunludur.",
    })
    .trim()
    .min(1, "E-posta adresi zorunludur.")
    .email("Geçerli bir e-posta adresi giriniz.")
    .transform((value) => value.toLowerCase()),

  password: z
    .string({
      required_error: "Şifre zorunludur.",
    })
    .min(8, "Şifre en az 8 karakter olmalıdır.")
    .max(72, "Şifre en fazla 72 karakter olabilir."),

  full_name: z
    .string({
      required_error: "Ad soyad zorunludur.",
    })
    .trim()
    .min(2, "Ad soyad en az 2 karakter olmalıdır.")
    .max(255, "Ad soyad en fazla 255 karakter olabilir."),

  role_code: z
    .string({
      required_error: "Rol seçimi zorunludur.",
    })
    .trim()
    .min(1, "Rol seçimi zorunludur.")
    .transform((value) => value.toUpperCase()),

  phone: z
    .string()
    .trim()
    .max(30, "Telefon numarası en fazla 30 karakter olabilir.")
    .optional()
    .or(z.literal("")),

  job_title: z
    .string()
    .trim()
    .max(100, "Ünvan en fazla 100 karakter olabilir.")
    .optional()
    .or(z.literal("")),

  employee_no: z
    .string()
    .trim()
    .max(50, "Personel numarası en fazla 50 karakter olabilir.")
    .optional()
    .or(z.literal("")),
});

export const updateUserSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Ad soyad en az 2 karakter olmalıdır.")
      .max(255, "Ad soyad en fazla 255 karakter olabilir.")
      .optional(),

    phone: z
      .string()
      .trim()
      .max(30, "Telefon numarası en fazla 30 karakter olabilir.")
      .optional()
      .or(z.literal("")),

    job_title: z
      .string()
      .trim()
      .max(100, "Ünvan en fazla 100 karakter olabilir.")
      .optional()
      .or(z.literal("")),

    employee_no: z
      .string()
      .trim()
      .max(50, "Personel numarası en fazla 50 karakter olabilir.")
      .optional()
      .or(z.literal("")),

    timezone: z
      .string()
      .trim()
      .min(1, "Saat dilimi boş olamaz.")
      .max(100, "Saat dilimi en fazla 100 karakter olabilir.")
      .optional(),

    language: z
      .string()
      .trim()
      .min(2, "Dil kodu en az 2 karakter olmalıdır.")
      .max(20, "Dil kodu en fazla 20 karakter olabilir.")
      .optional(),

    role_code: z
      .string()
      .trim()
      .min(1, "Rol kodu boş olamaz.")
      .transform((value) => value.toUpperCase())
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Güncellenecek en az bir alan gönderilmelidir.",
  });

export const updateUserStatusSchema = z.object({
  status: z.enum(["active", "inactive", "blocked"], {
    errorMap: () => ({
      message: "Durum active, inactive veya blocked olmalıdır.",
    }),
  }),
});
