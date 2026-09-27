import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const total = await prisma.apiUsageRecord.count();
  console.log("ApiUsageRecord rows total:", total);

  const recent = await prisma.apiUsageRecord.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      provider: true,
      service: true,
      characters: true,
      audioSeconds: true,
      latencyMs: true,
      status: true,
      estimatedCost: true,
      userId: true,
    },
  });
  for (const r of recent) {
    console.log(
      `  ${r.provider} | ${r.service} | chars=${r.characters} audioSec=${r.audioSeconds} | ${r.latencyMs}ms | ${r.status} | est$${r.estimatedCost} | user=${r.userId ?? "anonymous"}`
    );
  }

  const overrides = await prisma.providerSetting.findMany();
  console.log("ProviderSetting overrides:", overrides.length ? JSON.stringify(overrides.map((o) => `${o.service}=${o.provider}`)) : "none (env defaults active)");

  const secretsInUsage = await prisma.apiUsageRecord.count({
    where: {
      OR: [
        { provider: { contains: "sk-" } },
        { provider: { contains: "AIza" } },
      ],
    },
  });
  console.log("Secret-like values stored in usage table:", secretsInUsage, "(must be 0)");
}

main()
  .catch((e) => {
    console.error("FAILED:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
