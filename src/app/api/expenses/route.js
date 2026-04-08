import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const expenses = await prisma.expense.findMany({
      where: { businessId: session.businessId },
      orderBy: { createdAt: "desc" },
    });

    const safeExpenses = expenses.map(e => ({
      ...e,
      dateUnix: e.dateUnix ? e.dateUnix.toString() : null
    }));

    return NextResponse.json({ expenses: safeExpenses }, { status: 200 });
  } catch (error) {
    console.error("Expenses GET Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    
    const newExpense = await prisma.expense.create({
      data: {
        businessId: session.businessId,
        category: data.category,
        amount: Number(data.amount),
        description: data.description || "",
        dateUnix: BigInt(Date.now())
      },
    });

    const safeExpense = {
      ...newExpense,
      amount: Number(newExpense.amount),
      dateUnix: newExpense.dateUnix ? newExpense.dateUnix.toString() : null
    };

    return NextResponse.json({ expense: safeExpense }, { status: 201 });
  } catch (error) {
    console.error("Expenses POST Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
