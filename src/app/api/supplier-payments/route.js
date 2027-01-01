import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const payments = await prisma.supplierPayment.findMany({
      where: { businessId: session.businessId },
      orderBy: { dateUnix: "desc" },
      include: {
        supplier: { select: { name: true } },
      },
    });

    const safePayments = payments.map((rp) => ({
      ...rp,
      amount: Number(rp.amount),
      dateUnix: rp.dateUnix ? rp.dateUnix.toString() : null,
      supplierName: rp.supplier?.name,
    }));

    return NextResponse.json({ supplierPayments: safePayments }, { status: 200 });
  } catch (error) {
    console.error("Supplier Payments GET Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    const amount = Number(data.amount);
    if (!amount || amount <= 0 || !data.supplierId) {
      return NextResponse.json({ message: "Invalid payment data" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the SupplierPayment record
      const payment = await tx.supplierPayment.create({
        data: {
          businessId: session.businessId,
          supplierId: data.supplierId,
          amount: amount,
          note: data.note || "پارەدان بە کۆمپانیا (قاسە)",
          dateUnix: BigInt(Date.now()),
        },
      });

      // 2. Drop the supplier's standing debt
      const updatedSupplier = await tx.supplier.update({
        where: { id: data.supplierId },
        data: { balanceIqd: { decrement: amount } },
      });

      // 3. FIFO or Specific Allocation
      let remainingAmount = amount;
      const updatedPurchaseOrders = [];

      let unpaidPOs = [];
      if (data.purchaseOrderId) {
        const specificPO = await tx.purchaseOrder.findUnique({ where: { id: data.purchaseOrderId } });
        if (specificPO && ["not_paid", "partial"].includes(specificPO.paymentStatus)) {
          unpaidPOs = [specificPO];
        }
      } else {
        unpaidPOs = await tx.purchaseOrder.findMany({
          where: { 
            supplierId: data.supplierId,
            paymentStatus: { in: ["not_paid", "partial"] }
          },
          orderBy: { dateUnix: "asc" }
        });
      }

      for (const po of unpaidPOs) {
        if (remainingAmount <= 0) break;

        const totalAmt = Number(po.totalCost);
        const paidAmt = Number(po.paidAmount);
        const debtOnThisPO = totalAmt - paidAmt;

        if (debtOnThisPO > 0) {
          const amountToApply = Math.min(debtOnThisPO, remainingAmount);
          const newPaidAmount = paidAmt + amountToApply;
          const newStatus = newPaidAmount >= totalAmt ? "full_paid" : "partial";

          const updatedPO = await tx.purchaseOrder.update({
            where: { id: po.id },
            data: { 
              paidAmount: newPaidAmount,
              paymentStatus: newStatus
            }
          });

          updatedPurchaseOrders.push({
            ...updatedPO,
            quantity: Number(updatedPO.quantity),
            unitCost: Number(updatedPO.unitCost),
            totalCost: Number(updatedPO.totalCost),
            paidAmount: Number(updatedPO.paidAmount),
            dateUnix: updatedPO.dateUnix ? updatedPO.dateUnix.toString() : null
          });

          remainingAmount -= amountToApply;
        }
      }

      return { payment, updatedSupplier, updatedPurchaseOrders };
    });

    // 4. Log securely
    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "SUPPLIER_PAYMENT",
      entityType: "SupplierPayment",
      entityId: result.payment.id,
      details: {
        amount,
        supplierId: data.supplierId,
      },
    });

    const safePayment = {
      ...result.payment,
      amount: Number(result.payment.amount),
      dateUnix: result.payment.dateUnix ? result.payment.dateUnix.toString() : null,
    };

    return NextResponse.json(
      {
        payment: safePayment,
        updatedSupplier: {
          ...result.updatedSupplier,
          balanceIqd: Number(result.updatedSupplier.balanceIqd),
        },
        updatedPurchaseOrders: result.updatedPurchaseOrders,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Supplier Payments POST Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
