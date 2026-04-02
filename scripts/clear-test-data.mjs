import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearTestData() {
  console.log('🧹 Clearing test data...\n');

  // 1. Delete all transactions
  const txResult = await prisma.transaction.deleteMany({});
  console.log(`✅ Deleted ${txResult.count} transactions`);

  // 2. Delete all repayments
  const rpResult = await prisma.repayment.deleteMany({});
  console.log(`✅ Deleted ${rpResult.count} repayments`);

  // 3. Delete all audit logs
  const alResult = await prisma.auditLog.deleteMany({});
  console.log(`✅ Deleted ${alResult.count} audit logs`);

  // 4. Reset all customer balances to 0
  const custResult = await prisma.customer.updateMany({
    data: { balanceIqd: 0 },
  });
  console.log(`✅ Reset balance to 0 for ${custResult.count} customers`);

  // 5. Show remaining data (what we kept)
  const customers = await prisma.customer.findMany({ select: { name: true } });
  const products = await prisma.fuelProduct.findMany({ select: { fuelType: true, brand: true, currentStock: true } });

  console.log(`\n📋 Kept ${customers.length} customers: ${customers.map(c => c.name).join(', ')}`);
  console.log(`⛽ Kept ${products.length} products: ${products.map(p => `${p.fuelType} ${p.brand} (${p.currentStock}L)`).join(', ')}`);
  console.log('\n🎉 Database is clean and ready for testing!');

  await prisma.$disconnect();
}

clearTestData().catch((e) => {
  console.error('❌ Error:', e);
  prisma.$disconnect();
  process.exit(1);
});
