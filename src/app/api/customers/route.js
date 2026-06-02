import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const customers = await prisma.customer.findMany({
      where: {
        businessId: session.businessId,
        isArchived: false, // <-- SAAS FIX: Only fetch active customers
      },
      orderBy: { createdAt: "desc" },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    const safeCustomers = customers.map((c) => ({
      ...c,
      transactions: c.transactions.map((tx) => ({
        ...tx,
        dateUnix: tx.dateUnix ? tx.dateUnix.toString() : null,
      })),
    }));

    return NextResponse.json({ customers: safeCustomers }, { status: 200 });
  } catch (error) {
    console.error("Customers GET Error:", error);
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

    if (!data.name || data.name.trim() === "") {
      return NextResponse.json(
        { message: "Name is required" },
        { status: 400 },
      );
    }

    const newCustomer = await prisma.customer.create({
      data: {
        businessId: session.businessId,
        name: data.name,
        phone: data.phone || null,
        isArchived: false,
      },
    });

    return NextResponse.json({ customer: newCustomer }, { status: 201 });
  } catch (error) {
    console.error("Customers POST Error:", error);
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

    const { id } = await req.json();

    const customer = await prisma.customer.findFirst({
      where: { id, businessId: session.businessId },
      select: { id: true, balanceIqd: true },
    });

    if (!customer) {
      return NextResponse.json(
        { message: "Customer not found" },
        { status: 404 },
      );
    }

    const balanceIqd = Number(customer.balanceIqd || 0);
    if (balanceIqd > 0) {
      return NextResponse.json(
        { message: "ناتوانیت بیسڕیتەوە، قەرزی ماوە هەیە" },
        { status: 400 },
      );
    }

    // 1. Check if the customer has any transactions
    const txCount = await prisma.transaction.count({
      where: {
        customerId: id,
        businessId: session.businessId,
      },
    });
    await prisma.$transaction(async (tx) => {
      if (txCount > 0) {
        await tx.transaction.deleteMany({
          where: {
            customerId: id,
            businessId: session.businessId,
          },
        });
      }

      await tx.repayment.deleteMany({
        where: {
          customerId: id,
          businessId: session.businessId,
        },
      });

      await tx.customer.delete({
        where: {
          id: id,
          businessId: session.businessId,
        },
      });
    });

    return NextResponse.json(
      { message: "کڕیارەکە و هەموو پەیوەندیدارەکان سڕایەوە" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Customers DELETE Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// Add this to the bottom of route.js to handle restoring
export async function PATCH(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id, action } = await req.json();

    // If the frontend asks to restore the customer
    if (action === "restore") {
      const restoredCustomer = await prisma.customer.update({
        where: {
          id: id,
          businessId: session.businessId,
        },
        data: {
          isArchived: false, // Brings them back to life
        },
      });

      const safeRestoredCustomer = {
        ...restoredCustomer,
        balanceIqd: Number(restoredCustomer.balanceIqd || 0),
        creditLimit: Number(restoredCustomer.creditLimit || 0),
      };

      return NextResponse.json(
        {
          message: "کڕیارەکە بە سەرکەوتوویی گەڕێنرایەوە", // "Customer successfully restored"
          customer: safeRestoredCustomer,
        },
        { status: 200 },
      );
    }

    return NextResponse.json({ message: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Customers PATCH Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
