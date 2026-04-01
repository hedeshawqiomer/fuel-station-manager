import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("🚛 Starting Historical Unit Repair Script...");

  const transactions = await prisma.transaction.findMany({
    include: {
      fuelProduct: true
    }
  });

  let count = 0;
  for (const tx of transactions) {
    if (tx.fuelProduct && tx.fuelProduct.unit) {
      if (tx.unit !== tx.fuelProduct.unit) {
        await prisma.transaction.update({
          where: { id: tx.id },
          data: { unit: tx.fuelProduct.unit }
        });
        count++;
      }
    }
  }

  console.log(`✨ Successfully synchronized units for ${count} transactions!`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
