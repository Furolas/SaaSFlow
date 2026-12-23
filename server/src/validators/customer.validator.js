import { z } from "zod";

export const createCustomerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Tam ad en az 3 karakterden oluşmalıdır..")
    .max(150, "Tam ad en fazla 150 karakter olmalıdır.."),

  email: z.string().trim().email("Geçersiz email adresi.").optional(),

  phone: z
    .string()
    .trim()
    .min(10, "Telefon numarası en az 10 karakter olmalıdır.")
    .max(20, "Telefon numarası en fazla 20 karakter olmalıdır.")
    .optional(),

  company_name: z.string().trim().max(150).optional(),

  website: z.string().trim().url("Geçersiz website URL'si.").optional(),

  city: z.string().trim().max(100).optional(),

  country: z.string().trim().max(100).optional(),

  tax_number: z.string().trim().max(50).optional(),

  notes: z.string().trim().max(1000).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();
