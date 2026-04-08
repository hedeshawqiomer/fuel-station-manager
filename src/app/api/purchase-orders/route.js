import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const purchaseOrders = await prisma.purchaseOrder.findMany({
      where: { businessId: session.businessId },
      orderBy: { dateUnix: "desc" },
      include: {
        supplier: { select: { name: true } },
        fuelProduct: { select: { fuelType: true, brand: true, unit: true } }
      }
    });

    const safePOs = purchaseOrders.map((po) => ({
      ...po,
      quantity: Number(po.quantity),
      unitCost: Number(po.unitCost),
      totalCost: Number(po.totalCost),
      paidAmount: Number(po.paidAmount),
      dateUnix: po.dateUnix ? po.dateUnix.toString() : null,
      supplierName: po.supplier?.name,
      fuelType: po.fuelProduct?.fuelType,
      fuelBrand: po.fuelProduct?.brand,
    }));

    return NextResponse.json({ purchaseOrders: safePOs }, { status: 200 });
  } catch (error) {
    console.error("PurchaseOrders GET Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
