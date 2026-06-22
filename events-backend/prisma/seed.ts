import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const host = await prisma.user.upsert({
    where: { email: "host@example.com" },
    update: { name: "Demo Host", passwordHash },
    create: { name: "Demo Host", email: "host@example.com", passwordHash }
  });
  const attendee = await prisma.user.upsert({
    where: { email: "attendee@example.com" },
    update: { name: "Demo Attendee", passwordHash },
    create: { name: "Demo Attendee", email: "attendee@example.com", passwordHash }
  });
  const friend = await prisma.user.upsert({
    where: { email: "friend@example.com" },
    update: { name: "Demo Friend", passwordHash },
    create: { name: "Demo Friend", email: "friend@example.com", passwordHash }
  });

  const event = await prisma.event.upsert({
    where: { inviteCode: "DEMO2026" },
    update: { hostId: host.id },
    create: {
      title: "Summer Community Meetup",
      description: "A seeded event for exploring the Events app.",
      date: new Date("2026-07-15T00:00:00.000Z"),
      time: "18:30",
      location: "Budapest",
      inviteCode: "DEMO2026",
      hostId: host.id
    }
  });

  await prisma.booking.upsert({
    where: { eventId_userId: { eventId: event.id, userId: attendee.id } },
    update: { status: "approved" },
    create: { eventId: event.id, userId: attendee.id, status: "approved" }
  });
  await prisma.booking.upsert({
    where: { eventId_userId: { eventId: event.id, userId: friend.id } },
    update: { status: "pending" },
    create: { eventId: event.id, userId: friend.id, status: "pending" }
  });

  console.info("Seeded demo users (password: Password123!) and event invite DEMO2026.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
