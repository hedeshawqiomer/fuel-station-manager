import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // 1. Create a demo Business (Gas Station)
  const business = await prisma.business.upsert({
    where: { id: "demo-business-1" },
    update: {},
    create: {
      id: "demo-business-1",
      name: "محطة الوقود الرئيسية",
      address: "Erbil, Kurdistan",
      phone: "07501234567",
      plan: "pro",
    },
  });
  console.log("✅ Business created/found:", business.name);

  // 2. Create an Admin user for this business
  const hashedPassword = await bcrypt.hash("Admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@fuelpos.com" },
    update: { passwordHash: hashedPassword },
    create: {
      businessId: business.id,
      name: "Admin",
      email: "admin@fuelpos.com",
      passwordHash: hashedPassword,
      role: "admin",
    },
  });
  console.log("✅ Admin user created/found:", admin.email);

  // 3. Create some demo fuel products with inventory
  const benzin = await prisma.fuelProduct.create({
    data: {
      businessId: business.id,
      fuelType: "Benzin",
      brand: "Premium",
      unit: "لیتر",
      unitPriceIqd: 850,
      unitCostIqd: 750,
      currentStock: 5000,
      reorderLevel: 1000,
      maxCapacity: 10000,
    },
  }).catch(() => console.log("Benzin might already exist."));

  const diesel = await prisma.fuelProduct.create({
    data: {
      businessId: business.id,
      fuelType: "Diesel",
      brand: "Standard",
      unit: "لیتر",
      unitPriceIqd: 650,
      unitCostIqd: 550,
      currentStock: 8000,
      reorderLevel: 2000,
      maxCapacity: 15000,
    },
  }).catch(() => console.log("Diesel might already exist."));
  console.log("✅ Fuel products creation attempted.");

  // 4. Create a demo customer
  const customer = await prisma.customer.create({
    data: {
      businessId: business.id,
      name: "Ahmed Mohammed",
      phone: "07509876543",
      creditLimit: 5000000,
    },
  }).catch(() => console.log("Customer might already exist."));
  console.log("✅ Demo customer creation attempted.");

  console.log("\n🎉 Seeding complete!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Login with:");
  console.log("  Email:    admin@fuelpos.com");
  console.log("  Password: Admin123!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
