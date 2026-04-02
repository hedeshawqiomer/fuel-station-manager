import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getSession } from "../../../../lib/auth";
import { logAction } from "../../../../lib/audit";

export async function PUT(req) {
  try {
    const session = await getSession();
    // Only Owners and Managers can accept fuel deliveries
    const validRoles = ["admin", "manager", "خاوەن کار", "بەڕێوەبەر"];
    if (!session || !validRoles.includes(session.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();

    if (!data.id || !data.addedStock || Number(data.addedStock) <= 0) {
      return NextResponse.json(
        { message: "Invalid stock data" },
        { status: 400 },
      );
    }

    const addedAmount = Number(data.addedStock);

    // 1. Fetch original using ONLY the unique ID (Prisma fix!)
    const original = await prisma.fuelProduct.findUnique({
      where: { id: data.id },
    });

    // Manually verify it belongs to this business
    if (!original || original.businessId !== session.businessId) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    // 2. ATOMIC INCREMENT: Add the new fuel to the tank
    const updated = await prisma.fuelProduct.update({
      where: { id: data.id }, // 👈 Prisma fix: Only ID here too
      data: {
        currentStock: { increment: addedAmount },
      },
    });

    // 3. Log the delivery for the Owner's audit trail
    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "STOCK_REFILL",
      entityType: "FuelProduct",
      entityId: updated.id,
      details: {
        fuelType: updated.fuelType,
        addedLiters: addedAmount,
        stockBefore: Number(original.currentStock || 0),
        stockAfter: Number(updated.currentStock || 0),
      },
    });

    // Strip Decimals for safe JSON response
    const safeUpdated = {
      ...updated,
      unitPriceIqd: Number(updated.unitPriceIqd || 0),
      unitCostIqd: Number(updated.unitCostIqd || 0),
      currentStock: Number(updated.currentStock || 0),
    };

    return NextResponse.json({ product: safeUpdated }, { status: 200 });
  } catch (error) {
    console.error("Stock Refill PUT Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
