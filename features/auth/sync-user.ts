import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function syncUser() {
  const user = await currentUser();
  if (!user) return null;

  const email = user.emailAddresses[0]?.emailAddress ?? null;

  const dbUser = await prisma.user.upsert({
    where: { id: user.id },
    update: { email },
    create: {
      id: user.id,
      email,
    },
  });

  return dbUser;
}