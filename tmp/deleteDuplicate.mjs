import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.fuelProduct.delete({
    where: { id: "a0f12ee6-953a-414f-8282-8b43af0cb526" }
  });
  console.log("Duplicate deleted successfully!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
