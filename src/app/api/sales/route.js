import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const transactions = await prisma.transaction.findMany({
      where: { businessId: session.businessId },
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true } },
        fuelProduct: { select: { fuelType: true, unitPriceIqd: true, unit: true } },
        processedBy: { select: { name: true } }
      },
      take: 100 // Default limit for performance
    });

    // Convert BigInt safely
    const safeTransactions = transactions.map(tx => ({
      ...tx,
      dateUnix: tx.dateUnix ? tx.dateUnix.toString() : null
    }));

    return NextResponse.json({ transactions: safeTransactions }, { status: 200 });
  } catch (error) {
    console.error("Sales GET Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    // Verify product exists and get its cost for historical record binding
    const product = await prisma.fuelProduct.findFirst({
      where: { id: data.fuelProductId, businessId: session.businessId }
    });

    if (!product) {
      return NextResponse.json({ message: "Fuel product not found" }, { status: 404 });
    }

    if (!data.quantity || Number(data.quantity) <= 0) {
      return NextResponse.json({ message: "Invalid quantity" }, { status: 400 });
    }

    // Note: Stock validation purposely bypassed to allow negative inventory tracking
    // since the frontend currently does not strictly enforce supplier Purchase Orders yet.

    // Execute ATOMIC TRANSACTION: Create Sale + Decrement Inventory + Update Customer Debt
    const result = await prisma.$transaction(async (tx) => {
      // 1. Log Transaction
      const sale = await tx.transaction.create({
        data: {
          businessId: session.businessId,
          customerId: data.customerId,
          processedById: session.id, // User creating the sale
          fuelProductId: data.fuelProductId,
          quantity: Number(data.quantity),
          unitPrice: product.unitPriceIqd, // Capture current price dynamically!
          unitCost: product.unitCostIqd,   // Capture cost for profit reporting
          unit: product.unit,              // CAPTURE UNIT AT SALE TIME
          totalAmount: Number(product.unitPriceIqd) * Number(data.quantity),
          paidAmount: Number(data.paidAmount) || 0,
          paymentStatus: (() => {
            const total = Number(product.unitPriceIqd) * Number(data.quantity);
            const paid = Number(data.paidAmount) || 0;
            if (paid >= total) return "full_paid";
            if (paid > 0) return "partial";
            return "not_paid";
          })(),
          dateUnix: BigInt(Date.now())
        }
      });

      // 2. Decrement Tank Stock
      await tx.fuelProduct.update({
        where: { id: product.id },
        data: {
          currentStock: { decrement: Number(data.quantity) }
        }
      });

      return sale;
    });

    // JSON.stringify cannot natively serialize BigInts
    const safeResult = {
      ...result,
      dateUnix: result.dateUnix ? result.dateUnix.toString() : null
    };

    return NextResponse.json({ sale: safeResult }, { status: 201 });
  } catch (error) {
    console.error("Sales POST Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    
    const updatedTx = await prisma.$transaction(async (tx) => {
      const originalSale = await tx.transaction.findFirst({
        where: { id: data.id, businessId: session.businessId }
      });
      if (!originalSale) return null;

      const diffPaid = Number(data.paidAmount) - Number(originalSale.paidAmount);

      const updatedSale = await tx.transaction.update({
        where: { id: originalSale.id },
        data: {
          paidAmount: Number(data.paidAmount),
          paymentStatus: (() => {
            const paid = Number(data.paidAmount);
            if (paid >= Number(originalSale.totalAmount)) return "full_paid";
            if (paid > 0) return "partial";
            return "not_paid";
          })(),
        }
      });

      return updatedSale;
    });

    if (!updatedTx) {
      return NextResponse.json({ message: "Sale not found" }, { status: 404 });
    }

    const safeSale = {
      ...updatedTx,
      dateUnix: updatedTx.dateUnix ? updatedTx.dateUnix.toString() : null
    };

    return NextResponse.json({ sale: safeSale }, { status: 200 });
  } catch (error) {
    console.error("Sales PUT Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
