import { z } from "zod";

export const createPlanSchema = z.object({
  code: z
    .string()
    .min(2, {
      message: "Plan kodu en az 2 karakter olmalıdır.",
    })
    .max(50, {
      message: "Plan kodu en fazla 50 karakter olmalıdır.",
    }),

  name: z
    .string()
    .min(2, {
      message: "Plan adı en az 2 karakter olmalıdır.",
    })
    .max(100, {
      message: "Plan adı en fazla 100 karakter olmalıdır.",
    }),

  description: z
    .string()
    .max(500, {
      message: "Açıklama en fazla 500 karakter olmalıdır.",
    })
    .optional(),

  price_monthly: z.number().nonnegative({
    message: "Aylık fiyat negatif olamaz.",
  }),

  currency: z
    .string()
    .length(3, {
      message: "Para birimi 3 karakterli bir kod olmalıdır.",
    })
    .optional(),

  max_users: z.number().int().nonnegative().nullable().optional(),

  max_teams: z.number().int().nonnegative().nullable().optional(),

  max_customers: z.number().int().nonnegative().nullable().optional(),

  max_leads: z.number().int().nonnegative().nullable().optional(),

  status: z.enum(["active", "inactive"]).optional(),
});

export const updatePlanSchema = createPlanSchema.partial();

export const updatePlanStatusSchema = z.object({
  status: z.enum(["active", "inactive"]),
});

export const createSubscriptionSchema = z.object({
  company_id: z.string().uuid({
    message: "Geçerli bir company_id zorunludur.",
  }),

  plan_id: z.string().uuid({
    message: "Geçerli bir plan_id zorunludur.",
  }),

  provider: z
    .string()
    .max(100, {
      message: "Sağlayıcı en fazla 100 karakter olmalıdır.",
    })
    .optional(),

  external_id: z
    .string()
    .max(255, {
      message: "Harici kimlik en fazla 255 karakter olmalıdır.",
    })
    .nullable()
    .optional(),

  status: z.enum(["trial", "active", "past_due", "cancelled"]).optional(),

  current_period_start: z.string().nullable().optional(),

  current_period_end: z.string().nullable().optional(),

  cancel_at: z.string().nullable().optional(),
});

export const updateSubscriptionSchema = createSubscriptionSchema.partial();

export const createInvoiceSchema = z.object({
  company_id: z.string().uuid({
    message: "Geçerli bir company_id zorunludur.",
  }),

  subscription_id: z
    .string()
    .uuid({
      message: "subscription_id geçerli bir UUID olmalıdır.",
    })
    .nullable()
    .optional(),

  invoice_number: z
    .string()
    .min(1, {
      message: "Fatura numarası boş olamaz.",
    })
    .max(50, {
      message: "Fatura numarası en fazla 50 karakter olmalıdır.",
    })
    .optional(),

  provider: z
    .string()
    .max(100, {
      message: "Sağlayıcı en fazla 100 karakter olmalıdır.",
    })
    .optional(),

  external_id: z
    .string()
    .max(255, {
      message: "Harici kimlik en fazla 255 karakter olmalıdır.",
    })
    .nullable()
    .optional(),

  status: z.enum(["draft", "open", "paid", "overdue", "void"]).optional(),

  currency: z
    .string()
    .length(3, {
      message: "Para birimi 3 karakterli bir kod olmalıdır.",
    })
    .optional(),

  subtotal: z.number().nonnegative({
    message: "Ara toplam negatif olamaz.",
  }),

  tax_amount: z
    .number()
    .nonnegative({
      message: "Vergi tutarı negatif olamaz.",
    })
    .optional(),

  total_amount: z.number().nonnegative({
    message: "Toplam tutar negatif olamaz.",
  }),

  issued_at: z.string().nullable().optional(),

  due_at: z.string().nullable().optional(),

  paid_at: z.string().nullable().optional(),

  notes: z
    .string()
    .max(2000, {
      message: "Notlar en fazla 2000 karakter olmalıdır.",
    })
    .nullable()
    .optional(),
});

export const updateInvoiceSchema = createInvoiceSchema.partial();

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(["draft", "open", "paid", "overdue", "void"]),
});

export const updatePlatformSettingsSchema = z
  .object({
    site_name: z
      .string()
      .min(2, {
        message: "Site adı en az 2 karakter olmalıdır.",
      })
      .max(100, {
        message: "Site adı en fazla 100 karakter olmalıdır.",
      })
      .optional(),

    support_email: z
      .string()
      .email({
        message: "Destek e-postası geçerli olmalıdır.",
      })
      .max(255, {
        message: "Destek e-postası en fazla 255 karakter olmalıdır.",
      })
      .nullable()
      .optional(),

    default_currency: z
      .enum(["TRY", "USD", "EUR"], {
        message: "Varsayılan para birimi TRY, USD veya EUR olmalıdır.",
      })
      .optional(),

    default_timezone: z
      .string()
      .min(1, {
        message: "Varsayılan saat dilimi zorunludur.",
      })
      .max(100, {
        message: "Varsayılan saat dilimi en fazla 100 karakter olmalıdır.",
      })
      .optional(),

    maintenance_mode: z
      .boolean({
        message: "Bakım modu değeri boolean olmalıdır.",
      })
      .optional(),

    allow_new_registrations: z
      .boolean({
        message: "Yeni kayıtlara izin verme değeri boolean olmalıdır.",
      })
      .optional(),

    invoice_prefix: z
      .string()
      .min(1, {
        message: "Fatura öneki zorunludur.",
      })
      .max(20, {
        message: "Fatura öneki en fazla 20 karakter olmalıdır.",
      })
      .optional(),

    invoice_due_days: z
      .number()
      .int({
        message: "Fatura vade günü tam sayı olmalıdır.",
      })
      .min(0, {
        message: "Fatura vade günü negatif olamaz.",
      })
      .max(365, {
        message: "Fatura vade günü 365'ten büyük olamaz.",
      })
      .optional(),
  })
  .strict();

