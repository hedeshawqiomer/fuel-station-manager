import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

const getLiters = (quantity, unit) => {
  const isBarrel = /بەرمیل|barrel/i.test(unit);
  return Number(quantity) * (isBarrel ? 160 : 1);
};

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const transactions = await prisma.transaction.findMany({
      where: { businessId: session.businessId },
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true } },
        fuelProduct: {
          // 👇 ADDED 'brand: true' so your UI doesn't show () GAZ anymore!
          select: {
            fuelType: true,
            brand: true,
            unitPriceIqd: true,
            unit: true,
          },
        },
        processedBy: { select: { name: true } },
      },
      take: 100,
    });

    const safeTransactions = transactions.map((tx) => {
      // 🧠 GENIUS MATH PROOF: Reverse engineer the unit if Prisma forgot it!
      let derivedUnit = tx.unit || "لیتر";
      if (!tx.unit && tx.fuelProduct && tx.quantity > 0) {
        const pricePerLiter = Number(tx.fuelProduct.unitPriceIqd || 0);
        const expectedBarrelTotal = Number(tx.quantity) * 160 * pricePerLiter;
        // If the total price exactly matches the math of a Barrel, it WAS a Barrel!
        if (Math.abs(Number(tx.totalAmount) - expectedBarrelTotal) < 1) {
          derivedUnit = "بەرمیل";
        }
      }

      return {
        ...tx,
        unit: derivedUnit, // Send the scientifically proven unit to the UI
        dateUnix: tx.dateUnix ? tx.dateUnix.toString() : null,
      };
    });

    return NextResponse.json(
      { transactions: safeTransactions },
      { status: 200 },
    );
  } catch (error) {
    console.error("Sales GET Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    const product = await prisma.fuelProduct.findFirst({
      where: { id: data.fuelProductId, businessId: session.businessId },
    });

    if (!product)
      return NextResponse.json(
        { message: "Fuel product not found" },
        { status: 404 },
      );

    const safeQuantity = Number(data.quantity || data.qty);
    if (!safeQuantity || safeQuantity <= 0)
      return NextResponse.json(
        { message: "Invalid quantity" },
        { status: 400 },
      );

    const incomingUnit = data.unit || product.unit;
    const isBarrel = /بەرمیل|barrel/i.test(incomingUnit);
    const litersToDeduct = isBarrel ? safeQuantity * 160 : safeQuantity;

    if (Number(product.currentStock) < litersToDeduct) {
      return NextResponse.json(
        {
          message: `ناتوانیت بیفرۆشیت. تەنها ${product.currentStock} لیتر لە کۆگادا ماوە!`,
        },
        { status: 400 },
      );
    }

    const safePaidAmount = Number(data.paidAmount || data.paid || 0);
    const effectiveUnitPrice =
      data.unitPrice !== undefined && Number(data.unitPrice) > 0
        ? Number(data.unitPrice)
        : Number(product.unitPriceIqd || 0);
    const totalCalc = Math.round(effectiveUnitPrice * litersToDeduct);

    const result = await prisma.$transaction(async (tx) => {
      const sale = await tx.transaction.create({
        data: {
          businessId: session.businessId,
          customerId: data.customerId,
          processedById: session.id,
          fuelProductId: data.fuelProductId,
          quantity: safeQuantity,
          unit: incomingUnit,
          unitPrice: effectiveUnitPrice,
          unitCost: Number(product.unitCostIqd || 0),
          totalAmount: totalCalc,
          paidAmount: safePaidAmount,
          note: data.note || null,
          paymentStatus: (() => {
            if (safePaidAmount >= totalCalc) return "full_paid";
            if (safePaidAmount > 0) return "partial";
            return "not_paid";
          })(),
          dateUnix: BigInt(Date.now()),
        },
      });

      await tx.fuelProduct.update({
        where: { id: product.id },
        data: { currentStock: { decrement: litersToDeduct } },
      });

      // --- PHASE 4: THE DEBT ACCUMULATOR ---
      if (totalCalc > safePaidAmount) {
        const debtAmount = totalCalc - safePaidAmount;
        await tx.customer.update({
          where: { id: data.customerId },
          data: { balanceIqd: { increment: debtAmount } },
        });
      }

      return sale;
    });

    const safeResult = {
      ...result,
      dateUnix: result.dateUnix ? result.dateUnix.toString() : null,
      unitPrice: Number(result.unitPrice),
      unitCost: Number(result.unitCost),
      totalAmount: Number(result.totalAmount),
      paidAmount: Number(result.paidAmount),
      unit: incomingUnit, // Pass it back down
    };

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "ADD_SALE",
      entityType: "Transaction",
      entityId: safeResult.id,
      details: {
        customer: data.customer || "Unknown",
        total: safeResult.totalAmount,
        qty: safeQuantity,
        unit: incomingUnit,
      },
    });

    return NextResponse.json({ sale: safeResult }, { status: 201 });
  } catch (error) {
    console.error("Sales POST Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// --- SECURE PUT: Per-Transaction Payment Update ---
// Only allows INCREASING paidAmount (no tampering with other fields)
// Atomically adjusts customer.balanceIqd
export async function PUT(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const { id, paidAmount } = data;

    if (!id)
      return NextResponse.json({ message: "Missing transaction ID" }, { status: 400 });

    const newPaid = Number(paidAmount);
    if (isNaN(newPaid) || newPaid < 0)
      return NextResponse.json({ message: "Invalid paid amount" }, { status: 400 });

    const result = await prisma.$transaction(async (tx) => {
      // 1. Get the original transaction
      const original = await tx.transaction.findFirst({
        where: { id, businessId: session.businessId },
      });

      if (!original)
        throw new Error("Transaction not found");

      const oldPaid = Number(original.paidAmount);
      const total = Number(original.totalAmount);

      // Security: Only allow increasing the paid amount
      if (newPaid < oldPaid) {
        throw new Error("Cannot reduce paid amount");
      }

      // Cap at total amount
      const finalPaid = Math.min(newPaid, total);
      const additionalPayment = finalPaid - oldPaid;

      // 2. Determine new payment status
      let newStatus;
      if (finalPaid >= total) newStatus = "full_paid";
      else if (finalPaid > 0) newStatus = "partial";
      else newStatus = "not_paid";

      // 3. Update the transaction
      const updatedSale = await tx.transaction.update({
        where: { id: original.id },
        data: {
          paidAmount: finalPaid,
          paymentStatus: newStatus,
        },
      });

      let newRepayment = null;

      // 4. Atomically reduce customer debt by the additional payment
      if (additionalPayment > 0) {
        await tx.customer.update({
          where: { id: original.customerId },
          data: { balanceIqd: { decrement: additionalPayment } },
        });

        // 4b. Create a matching Repayment record so it appears in the History ledger!
        newRepayment = await tx.repayment.create({
          data: {
            businessId: session.businessId,
            customerId: original.customerId,
            amount: additionalPayment,
            note: `دانەوەی قەرزی پسووڵەی ناو تۆماری فرۆشتن`,
            dateUnix: Date.now(),
          }
        });
      }

      return { updatedSale, newRepayment };
    });

    const updatedSale = result.updatedSale;
    const newRepayment = result.newRepayment;

    // 5. Audit log
    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "UPDATE_SALE_PAYMENT",
      entityType: "Transaction",
      entityId: updatedSale.id,
      details: {
        oldPaid: data.oldPaid,
        newPaid: Number(updatedSale.paidAmount),
      },
    });

    return NextResponse.json(
      {
        sale: {
          ...updatedSale,
          quantity: Number(updatedSale.quantity),
          unitPrice: Number(updatedSale.unitPrice),
          unitCost: Number(updatedSale.unitCost),
          dateUnix: updatedSale.dateUnix ? updatedSale.dateUnix.toString() : null,
          totalAmount: Number(updatedSale.totalAmount),
          paidAmount: Number(updatedSale.paidAmount),
        },
        repayment: newRepayment ? {
          ...newRepayment,
          amount: Number(newRepayment.amount),
          dateUnix: newRepayment.dateUnix.toString(),
        } : null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Sales PUT Error:", error);
    const msg = error.message === "Cannot reduce paid amount"
      ? "ناتوانیت بڕی پارەدراوەکە کەمبکەیتەوە"
      : error.message === "Transaction not found"
        ? "ئەم فرۆشتنە نەدۆزرایەوە"
        : "Internal Server Error";
    return NextResponse.json({ message: msg }, { status: 400 });
  }
}


export async function DELETE(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const isAuthorized = ["admin", "owner", "بەڕێوەبەر", "خاوەن کار"].includes(
      session.role,
    );
    if (!isAuthorized)
      return NextResponse.json(
        { message: "Forbidden: Admin access required" },
        { status: 403 },
      );

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id)
      return NextResponse.json({ message: "Missing ID" }, { status: 400 });

    const deletedTx = await prisma.$transaction(async (tx) => {
      const originalSale = await tx.transaction.findFirst({
        where: { id, businessId: session.businessId },
      });
      if (!originalSale) return null;

      // Smart Math for Deletions
      let derivedUnit = originalSale.unit || "لیتر";
      if (!originalSale.unit && originalSale.quantity > 0) {
        const expectedBarrelTotal =
          Number(originalSale.quantity) * 160 * Number(originalSale.unitPrice);
        if (
          Math.abs(Number(originalSale.totalAmount) - expectedBarrelTotal) < 1
        ) {
          derivedUnit = "بەرمیل";
        }
      }

      const litersToReturn = getLiters(originalSale.quantity, derivedUnit);

      await tx.fuelProduct.update({
        where: { id: originalSale.fuelProductId },
        data: { currentStock: { increment: litersToReturn } },
      });

      // --- PHASE 4: DEBT REVERSAL ---
      const unpaidAmount = Number(originalSale.totalAmount) - Number(originalSale.paidAmount);
      if (unpaidAmount > 0) {
        await tx.customer.update({
          where: { id: originalSale.customerId },
          data: { balanceIqd: { decrement: unpaidAmount } },
        });
      }

      return await tx.transaction.delete({
        where: { id: originalSale.id },
      });
    });

    if (!deletedTx)
      return NextResponse.json({ message: "Sale not found" }, { status: 404 });

    return NextResponse.json(
      { message: "Sale deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Sales DELETE Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
