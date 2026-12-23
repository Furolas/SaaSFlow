import { z } from "zod";

export const createLeadSchema = z.object({
  customer_id: z.string().uuid({
    message: "Geçerli bir customer_id zorunludur.",
  }),

  estimated_value: z.number().nonnegative().optional(),

  expected_close_date: z.string().optional(),

  status: z.enum(["new", "contacted", "qualified", "proposal", "won", "lost"]),

  source: z.string().max(100).optional(),

  notes: z.string().max(1000).optional(),

  assigned_to: z
    .string()
    .uuid({
      message: "assigned_to geçerli bir UUID olmalıdır.",
    })
    .optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

