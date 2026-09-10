import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkDb() {
  console.log("Checking database connection...");
  const userCount = await prisma.user.count();
  const langCount = await prisma.language.count();
  const sessionCount = await prisma.translationSession.count();

  console.log(`Users in database: ${userCount}`);
  console.log(`Languages configured: ${langCount}`);
  console.log(`Translation sessions: ${sessionCount}`);

  if (langCount === 0) {
    throw new Error("Languages not populated!");
  }
  console.log("Database connectivity test PASSED! ✅");
}

checkDb()
  .catch((e) => {
    console.error("DB check failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

