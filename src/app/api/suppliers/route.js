import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const suppliers = await prisma.supplier.findMany({
      where: {
        businessId: session.businessId,
        isArchived: false,
      },
      orderBy: { createdAt: "desc" },
    });

    const safeSuppliers = suppliers.map((s) => ({
      ...s,
      balanceIqd: Number(s.balanceIqd),
    }));

    return NextResponse.json({ suppliers: safeSuppliers }, { status: 200 });
  } catch (error) {
    console.error("Suppliers GET Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    if (!data.name || data.name.trim() === "") {
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }

    const supplier = await prisma.supplier.create({
      data: {
        businessId: session.businessId,
        name: data.name.trim(),
        phone: data.phone || null,
        email: data.email || null,
        notes: data.notes || null,
      },
    });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "ADD_SUPPLIER",
      entityType: "Supplier",
      entityId: supplier.id,
      details: { name: supplier.name },
    });

    const safeSupplier = {
      ...supplier,
      balanceIqd: Number(supplier.balanceIqd),
    };

    return NextResponse.json({ supplier: safeSupplier }, { status: 201 });
  } catch (error) {
    console.error("Suppliers POST Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
