import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

// Force Next.js to never cache this API so stock is always live
export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const products = await prisma.fuelProduct.findMany({
      where: { businessId: session.businessId },
      orderBy: { createdAt: "desc" },
    });

    // Convert Prisma Decimals to Numbers so frontend doesn't see "0"
    const safeProducts = products.map((p) => ({
      ...p,
      unitPriceIqd: Number(p.unitPriceIqd || 0),
      unitCostIqd: Number(p.unitCostIqd || 0),
      currentStock: Number(p.currentStock || 0),
      reorderLevel: Number(p.reorderLevel || 0),
      maxCapacity: Number(p.maxCapacity || 0),
    }));

    return NextResponse.json({ products: safeProducts }, { status: 200 });
  } catch (error) {
    console.error("Products GET Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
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
      unit: data.unit || "لیتر",
      currentStock: Number(data.currentStock || 0),
    };

    const newProduct = await prisma.fuelProduct.create({
      data: productPayload,
    });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "CREATE_PRODUCT",
      entityType: "FuelProduct",
      entityId: newProduct.id,
      details: {
        fuelType: newProduct.fuelType,
        brand: newProduct.brand,
        unitPrice: Number(newProduct.unitPriceIqd),
      },
    });

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error) {
    console.error("Products POST Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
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
    if (!data.id)
      return NextResponse.json(
        { message: "Missing Product ID" },
        { status: 400 },
      );

    // 1. Fetch original for logging
    const original = await prisma.fuelProduct.findUnique({
      where: { id: data.id, businessId: session.businessId },
    });
    if (!original)
      return NextResponse.json({ message: "Not found" }, { status: 404 });

    // 2. Update the product
    const updated = await prisma.fuelProduct.update({
      where: { id: data.id, businessId: session.businessId },
      data: {
        unitPriceIqd:
          data.unitPriceIqd !== undefined
            ? Number(data.unitPriceIqd)
            : undefined,
        unitCostIqd:
          data.unitCostIqd !== undefined ? Number(data.unitCostIqd) : undefined,
        currentStock:
          data.currentStock !== undefined
            ? Number(data.currentStock)
            : undefined,
      },
    });

    // 3. Log the change safely (forcing Numbers to prevent JSON crashes)
    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "UPDATE_PRODUCT",
      entityType: "FuelProduct",
      entityId: updated.id,
      details: {
        priceBefore: Number(original.unitPriceIqd || 0),
        priceAfter: Number(updated.unitPriceIqd || 0),
      },
    });

    const safeProduct = {
      ...updated,
      unitPriceIqd: Number(updated.unitPriceIqd || 0),
      unitCostIqd: Number(updated.unitCostIqd || 0),
      currentStock: Number(updated.currentStock || 0),
      reorderLevel: Number(updated.reorderLevel || 0),
      maxCapacity: Number(updated.maxCapacity || 0),
    };

    return NextResponse.json({ product: safeProduct }, { status: 200 });
  } catch (error) {
    console.error("Products PUT Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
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
      where: { fuelProductId: id },
    });

    if (txCount > 0) {
      return NextResponse.json(
        { message: "ئەم بەرهەمە مامەڵەی فرۆشتنی هەیە، ناتوانیت بیسڕیتەوە." },
        { status: 400 },
      );
    }

    const deleted = await prisma.fuelProduct.delete({
      where: { id, businessId: session.businessId },
    });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "DELETE_PRODUCT",
      entityType: "FuelProduct",
      entityId: id,
      details: { fuelType: deleted.fuelType, brand: deleted.brand },
    });

    return NextResponse.json(
      { message: "Deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Products DELETE Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
