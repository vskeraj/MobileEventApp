import { z } from "zod";

export const inviteCodeParamSchema = z.object({
  code: z.string().min(1, "Invite code is required")
});
