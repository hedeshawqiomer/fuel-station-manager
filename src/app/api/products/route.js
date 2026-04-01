import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const products = await prisma.fuelProduct.findMany({
      where: { businessId: session.businessId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    console.error("Products GET Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    const validRoles = ["admin", "manager", "خاوەن کار", "بەڕێوەبەر"];
    if (!session || !validRoles.includes(session.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();
    
    const productPayload = {
      businessId: session.businessId,
      fuelType: data.fuelType,
      brand: data.brand || "Standard",
      unitPriceIqd: Number(data.unitPriceIqd),
      unitCostIqd: Number(data.unitCostIqd || 0),
      unit: data.unit || "لیتر"
    };

    if (data.currentStock !== undefined) productPayload.currentStock = Number(data.currentStock);
    if (data.maxCapacity !== undefined) productPayload.maxCapacity = Number(data.maxCapacity);
    if (data.reorderLevel !== undefined) productPayload.reorderLevel = Number(data.reorderLevel);

    const newProduct = await prisma.fuelProduct.create({
      data: productPayload,
    });

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error) {
    console.error("Products POST Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getSession();
    const validRoles = ["admin", "manager", "خاوەن کار", "بەڕێوەبەر"];
    if (!session || !validRoles.includes(session.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();
    
    const updated = await prisma.fuelProduct.update({
      where: { id: data.id, businessId: session.businessId },
      data: {
        unitPriceIqd: data.unitPriceIqd ? Number(data.unitPriceIqd) : undefined,
      }
    });

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    console.error("Products PUT Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getSession();
    const validRoles = ["admin", "manager", "خاوەن کار", "بەڕێوەبەر"];
    if (!session || !validRoles.includes(session.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id } = await req.json();
    
    const txCount = await prisma.transaction.count({
      where: { fuelProductId: id }
    });

    if (txCount > 0) {
      return NextResponse.json(
        { message: "ئەم بەرهەمە مامەڵەی فرۆشتنی هەیە، ناتوانیت بیسڕیتەوە بۆ پاراستنی داتای دارایی." },
        { status: 400 }
      );
    }

    await prisma.fuelProduct.delete({
      where: { id, businessId: session.businessId }
    });

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Products DELETE Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
