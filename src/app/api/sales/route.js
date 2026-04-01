import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

// --- SAAS FIX: Strict Math Converter ---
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
          select: { fuelType: true, unitPriceIqd: true, unit: true },
        },
        processedBy: { select: { name: true } },
      },
      take: 100,
    });

    const safeTransactions = transactions.map((tx) => ({
      ...tx,
      dateUnix: tx.dateUnix ? tx.dateUnix.toString() : null,
    }));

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
    if (!data.quantity || Number(data.quantity) <= 0)
      return NextResponse.json(
        { message: "Invalid quantity" },
        { status: 400 },
      );

    const oneMinuteAgo = BigInt(Date.now() - 60000);
    const possibleDuplicate = await prisma.transaction.findFirst({
      where: {
        businessId: session.businessId,
        customerId: data.customerId,
        fuelProductId: data.fuelProductId,
        quantity: Number(data.quantity),
        dateUnix: { gte: oneMinuteAgo },
      },
    });

    if (possibleDuplicate) {
      return NextResponse.json(
        {
          message:
            "ئەم مامەڵەیە پێشتر تۆمارکراوە (دووبارەبوونەوەی گومانلێکراو)",
          isDuplicate: true,
        },
        { status: 409 },
      );
    }

    // SAAS FIX: Convert to Liters for the tank math!
    const litersToDeduct = getLiters(data.quantity, product.unit);

    // Block overselling at the API level
    if (Number(product.currentStock) < litersToDeduct) {
      return NextResponse.json(
        {
          message: `ناتوانیت بیفرۆشیت. تەنها ${product.currentStock} لیتر لە کۆگادا ماوە!`,
        },
        { status: 400 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const sale = await tx.transaction.create({
        data: {
          businessId: session.businessId,
          customerId: data.customerId,
          processedById: session.id,
          fuelProductId: data.fuelProductId,
          quantity: Number(data.quantity),
          unitPrice: product.unitPriceIqd,
          unitCost: product.unitCostIqd,
          unit: product.unit,
          totalAmount: Number(product.unitPriceIqd) * Number(data.quantity),
          paidAmount: Number(data.paidAmount) || 0,
          paymentStatus: (() => {
            const total = Number(product.unitPriceIqd) * Number(data.quantity);
            const paid = Number(data.paidAmount) || 0;
            if (paid >= total) return "full_paid";
            if (paid > 0) return "partial";
            return "not_paid";
          })(),
          dateUnix: BigInt(Date.now()),
        },
      });

      // SAAS FIX: Deduct the CORRECT amount of Liters
      await tx.fuelProduct.update({
        where: { id: product.id },
        data: {
          currentStock: { decrement: litersToDeduct },
        },
      });

      return sale;
    });

    const safeResult = {
      ...result,
      dateUnix: result.dateUnix ? result.dateUnix.toString() : null,
    };

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "ADD_SALE",
      entityType: "Transaction",
      entityId: safeResult.id,
      details: {
        customer: safeResult.customer,
        total: safeResult.totalAmount,
        qty: safeResult.quantity,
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

export async function PUT(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    const updatedTx = await prisma.$transaction(async (tx) => {
      const originalSale = await tx.transaction.findFirst({
        where: { id: data.id, businessId: session.businessId },
      });
      if (!originalSale) return null;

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
        },
      });

      return updatedSale;
    });

    if (!updatedTx) {
      return NextResponse.json({ message: "Sale not found" }, { status: 404 });
    }

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "UPDATE_SALE",
      entityType: "Transaction",
      entityId: updatedTx.id,
      details: { paidAmount: data.paidAmount },
    });

    const safeSale = {
      ...updatedTx,
      dateUnix: updatedTx.dateUnix ? updatedTx.dateUnix.toString() : null,
    };

    return NextResponse.json({ sale: safeSale }, { status: 200 });
  } catch (error) {
    console.error("Sales PUT Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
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

      // SAAS FIX: Return the CORRECT amount of Liters to the tank
      const litersToReturn = getLiters(
        originalSale.quantity,
        originalSale.unit,
      );

      await tx.fuelProduct.update({
        where: { id: originalSale.fuelProductId },
        data: {
          currentStock: { increment: litersToReturn },
        },
      });

      return await tx.transaction.delete({
        where: { id: originalSale.id },
      });
    });

    if (!deletedTx)
      return NextResponse.json({ message: "Sale not found" }, { status: 404 });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "DELETE_SALE",
      entityType: "Transaction",
      entityId: id,
      details: {
        customer: deletedTx.customer,
        total: deletedTx.totalAmount,
        qty: deletedTx.quantity,
      },
    });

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
