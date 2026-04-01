import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.fuelProduct.findMany();
  console.log("Total Products:", products.length);
  products.forEach(p => console.log(`${p.id} | ${p.fuelType} | ${p.unitPriceIqd}`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
