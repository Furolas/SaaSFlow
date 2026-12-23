import { z } from "zod";

export const createTeamSchema = z.object({
  name: z
    .string({
      required_error: "Takım adı zorunludur.",
    })
    .trim()
    .min(2, "Takım adı en az 2 karakter olmalıdır.")
    .max(100, "Takım adı en fazla 100 karakter olmalıdır."),

  description: z
    .string()
    .trim()
    .max(500, "Açıklama en fazla 500 karakter olmalıdır.")
    .optional()
    .or(z.literal("")),
});

export const updateTeamSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Takım adı en az 2 karakter olmalıdır.")
      .max(100, "Takım adı en fazla 100 karakter olmalıdır.")
      .optional(),

    description: z
      .string()
      .trim()
      .max(500, "Açıklama en fazla 500 karakter olmalıdır.")
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: "En az bir alan gönderilmelidir.",
  });

export const addTeamMemberSchema = z.object({
  profile_id: z.string().uuid("Profile ID geçerli bir UUID olmalıdır."),
});
