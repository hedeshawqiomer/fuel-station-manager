import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const DUPLICATE_ID = "a0f12ee6-953a-414f-8282-8b43af0cb526"; // The 550
  const ORIGINAL_ID = "c9c0cfeb-6c78-4487-aabf-b56f58551344"; // The 650

  // 1. Re-assign all transactions from Duplicate to Original
  const updatedTxs = await prisma.transaction.updateMany({
    where: { fuelProductId: DUPLICATE_ID },
    data: { fuelProductId: ORIGINAL_ID }
  });
  console.log(`Merged ${updatedTxs.count} transactions to the original product!`);

  // 2. Safely delete the duplicate now that it's unlinked
  await prisma.fuelProduct.delete({
    where: { id: DUPLICATE_ID }
  });
  console.log("Successfully wiped the duplicate product from the database forever.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
