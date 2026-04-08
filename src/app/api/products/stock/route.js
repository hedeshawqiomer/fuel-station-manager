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

    if (!data.id || !data.addedStock || Number(data.addedStock) <= 0 || !data.supplierId) {
      return NextResponse.json(
        { message: "Invalid PO data: missing product, valid stock, or supplier" },
        { status: 400 },
      );
    }

    const addedAmount = Number(data.addedStock);
    const unitCost = Number(data.unitCost || 0);
    const paidAmount = Number(data.paidAmount || 0);
    const totalCost = addedAmount * unitCost;

    // 1. Fetch original using ONLY the unique ID
    const original = await prisma.fuelProduct.findUnique({
      where: { id: data.id },
    });

    if (!original || original.businessId !== session.businessId) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    // Determine payment status
    let paymentStatus = "not_paid";
    if (paidAmount >= totalCost && totalCost > 0) paymentStatus = "full_paid";
    else if (paidAmount > 0) paymentStatus = "partial";

    // Create the huge atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      // A. Increment the actual Fuel Tank
      const updatedProduct = await tx.fuelProduct.update({
        where: { id: data.id },
        data: {
          currentStock: { increment: addedAmount },
          unitCostIqd: unitCost, // Update the moving cost basis of the tank
        },
      });

      // B. Generate the Purchase Order receipt
      const purchaseOrder = await tx.purchaseOrder.create({
        data: {
          businessId: session.businessId,
          fuelProductId: data.id,
          supplierId: data.supplierId,
          processedById: session.id,
          quantity: addedAmount,
          unitCost: unitCost,
          totalCost: totalCost,
          paidAmount: paidAmount,
          paymentStatus: paymentStatus,
          dateUnix: BigInt(Date.now()),
        },
        include: {
          supplier: { select: { name: true } },
          fuelProduct: { select: { fuelType: true, brand: true, unit: true } }
        }
      });

      // C. The Accounts Payable Debt Logic
      if (totalCost > paidAmount) {
        const debtAdded = totalCost - paidAmount;
        await tx.supplier.update({
          where: { id: data.supplierId },
          data: { balanceIqd: { increment: debtAdded } },
        });
      }

      return { updatedProduct, purchaseOrder };
    });

    // 3. Log the delivery for the Owner's audit trail
    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "PURCHASE_ORDER",
      entityType: "FuelProduct",
      entityId: result.updatedProduct.id,
      details: {
        fuelType: result.updatedProduct.fuelType,
        addedLiters: addedAmount,
        totalCost,
        stockBefore: Number(original.currentStock || 0),
        stockAfter: Number(result.updatedProduct.currentStock || 0),
      },
    });

    // Format safe response
    const safeUpdated = {
      ...result.updatedProduct,
      unitPriceIqd: Number(result.updatedProduct.unitPriceIqd || 0),
      unitCostIqd: Number(result.updatedProduct.unitCostIqd || 0),
      currentStock: Number(result.updatedProduct.currentStock || 0),
    };

    const safePO = {
      ...result.purchaseOrder,
      quantity: Number(result.purchaseOrder.quantity),
      unitCost: Number(result.purchaseOrder.unitCost),
      totalCost: Number(result.purchaseOrder.totalCost),
      paidAmount: Number(result.purchaseOrder.paidAmount),
      dateUnix: result.purchaseOrder.dateUnix ? result.purchaseOrder.dateUnix.toString() : null,
      supplierName: result.purchaseOrder.supplier?.name,
      fuelType: result.purchaseOrder.fuelProduct?.fuelType,
      fuelBrand: result.purchaseOrder.fuelProduct?.brand,
    };

    return NextResponse.json(
      { product: safeUpdated, purchaseOrder: safePO },
      { status: 200 }
    );
  } catch (error) {
    console.error("Stock Refill PUT Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
