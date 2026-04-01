import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("🛠️ Starting Payment Status Repair Script...");

  const transactions = await prisma.transaction.findMany();
  let updatedCount = 0;

  for (const tx of transactions) {
    const total = Number(tx.totalAmount);
    const paid = Number(tx.paidAmount);
    let correctStatus = "not_paid";

    if (paid >= total) {
      correctStatus = "full_paid";
    } else if (paid > 0) {
      correctStatus = "partial";
    }

    if (tx.paymentStatus !== correctStatus) {
      await prisma.transaction.update({
        where: { id: tx.id },
        data: { paymentStatus: correctStatus }
      });
      updatedCount++;
    }
  }

  console.log(`✅ Successfully repaired ${updatedCount} transactions!`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
