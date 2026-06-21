import { AppError } from "../../lib/http.js";
import { prisma } from "../../lib/prisma.js";
import { serializeUser } from "../../lib/serializers.js";

export async function getUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return serializeUser(user);
}
