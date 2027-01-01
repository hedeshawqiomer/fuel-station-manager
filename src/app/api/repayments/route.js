import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const repayments = await prisma.repayment.findMany({
      where: { businessId: session.businessId },
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true } },
      },
    });

    const safeRepayments = repayments.map((rp) => ({
      ...rp,
      amount: Number(rp.amount),
      dateUnix: rp.dateUnix ? rp.dateUnix.toString() : null,
    }));

    return NextResponse.json({ repayments: safeRepayments }, { status: 200 });
  } catch (error) {
    console.error("Repayments GET Error:", error);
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

    const amount = Number(data.amount);
    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid amount" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the repayment record
      const repayment = await tx.repayment.create({
        data: {
          businessId: session.businessId,
          customerId: data.customerId,
          amount: amount,
          note: data.note || "دانەوەی قەرز (قاسە)",
          dateUnix: BigInt(Date.now()),
        },
      });

      // 2. Atomically drop the customer's standing debt
      const updatedCustomer = await tx.customer.update({
        where: { id: data.customerId },
        data: { balanceIqd: { decrement: amount } },
      });

      // 3. FIFO or Specific Allocation
      let remainingAmount = amount;
      const updatedTransactions = [];

      let unpaidTxs = [];
      if (data.transactionId) {
        const specificTx = await tx.transaction.findUnique({ where: { id: data.transactionId } });
        if (specificTx && ["not_paid", "partial"].includes(specificTx.paymentStatus)) {
          unpaidTxs = [specificTx];
        }
      } else {
        // Find all unpaid/partial transactions for this customer, oldest first
        unpaidTxs = await tx.transaction.findMany({
          where: { 
            customerId: data.customerId,
            paymentStatus: { in: ["not_paid", "partial"] }
          },
          orderBy: { dateUnix: "asc" }
        });
      }

      for (const t of unpaidTxs) {
        if (remainingAmount <= 0) break;

        const totalAmt = Number(t.totalAmount);
        const paidAmt = Number(t.paidAmount);
        const debtOnThisTx = totalAmt - paidAmt;

        if (debtOnThisTx > 0) {
          const amountToApply = Math.min(debtOnThisTx, remainingAmount);
          const newPaidAmount = paidAmt + amountToApply;
          const newStatus = newPaidAmount >= totalAmt ? "full_paid" : "partial";

          const updatedTx = await tx.transaction.update({
            where: { id: t.id },
            data: { 
              paidAmount: newPaidAmount,
              paymentStatus: newStatus
            }
          });

          updatedTransactions.push({
            ...updatedTx,
            totalAmount: Number(updatedTx.totalAmount),
            paidAmount: Number(updatedTx.paidAmount),
            unitPrice: Number(updatedTx.unitPrice),
            unitCost: Number(updatedTx.unitCost),
            quantity: Number(updatedTx.quantity),
            dateUnix: updatedTx.dateUnix ? updatedTx.dateUnix.toString() : null
          });

          remainingAmount -= amountToApply;
        }
      }

      return { repayment, updatedCustomer, updatedTransactions };
    });

    // 3. Log securely
    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "ADD_REPAYMENT",
      entityType: "Repayment",
      entityId: result.repayment.id,
      details: {
        amount,
        customerId: data.customerId,
      },
    });

    const safeRepayment = {
      ...result.repayment,
      amount: Number(result.repayment.amount),
      dateUnix: result.repayment.dateUnix
        ? result.repayment.dateUnix.toString()
        : null,
    };

    return NextResponse.json(
      {
        repayment: safeRepayment,
        updatedCustomer: {
          ...result.updatedCustomer,
          balanceIqd: Number(result.updatedCustomer.balanceIqd),
        },
        updatedTransactions: result.updatedTransactions,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Repayments POST Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
