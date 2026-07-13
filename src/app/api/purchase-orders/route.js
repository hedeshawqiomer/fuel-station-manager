import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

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

export async function POST(req) {
  try {
    const session = await getSession();
    const validRoles = ["admin", "manager", "خاوەن کار", "بەڕێوەبەر"];
    if (!session || !validRoles.includes(session.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();

    if (!data.fuelProductId || !data.quantity || Number(data.quantity) <= 0 || !data.supplierId) {
      return NextResponse.json(
        { message: "Invalid PO data: missing product, valid quantity, or supplier" },
        { status: 400 },
      );
    }

    const addedAmount = Number(data.quantity);
    const unitCost = Number(data.unitCost || 0);
    const paidAmount = Number(data.paidAmount || 0);
    const totalCost = addedAmount * unitCost;

    const original = await prisma.fuelProduct.findUnique({
      where: { id: data.fuelProductId },
    });

    if (!original || original.businessId !== session.businessId) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    let paymentStatus = "not_paid";
    if (paidAmount >= totalCost && totalCost > 0) paymentStatus = "full_paid";
    else if (paidAmount > 0) paymentStatus = "partial";

    const result = await prisma.$transaction(async (tx) => {
      const updatedProduct = await tx.fuelProduct.update({
        where: { id: data.fuelProductId },
        data: {
          currentStock: { increment: addedAmount },
          unitCostIqd: unitCost,
        },
      });

      const purchaseOrder = await tx.purchaseOrder.create({
        data: {
          businessId: session.businessId,
          fuelProductId: data.fuelProductId,
          supplierId: data.supplierId,
          processedById: session.id,
          quantity: addedAmount,
          unitCost: unitCost,
          totalCost: totalCost,
          paidAmount: paidAmount,
          paymentStatus: paymentStatus,
          dateUnix: BigInt(Date.now()),
        },
        include: {
          supplier: { select: { name: true } },
          fuelProduct: { select: { fuelType: true, brand: true, unit: true } }
        }
      });

      if (totalCost > paidAmount) {
        const debtAdded = totalCost - paidAmount;
        await tx.supplier.update({
          where: { id: data.supplierId },
          data: { balanceIqd: { increment: debtAdded } },
        });
      }

      return { updatedProduct, purchaseOrder };
    }, { maxWait: 15000, timeout: 15000 });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "CREATE_PURCHASE_ORDER",
      entityType: "PurchaseOrder",
      entityId: result.purchaseOrder.id,
      details: {
        fuelType: result.updatedProduct.fuelType,
        addedLiters: addedAmount,
        totalCost,
      },
    });

    const safePO = {
      ...result.purchaseOrder,
      quantity: Number(result.purchaseOrder.quantity),
      unitCost: Number(result.purchaseOrder.unitCost),
      totalCost: Number(result.purchaseOrder.totalCost),
      paidAmount: Number(result.purchaseOrder.paidAmount),
      dateUnix: result.purchaseOrder.dateUnix ? result.purchaseOrder.dateUnix.toString() : null,
      supplierName: result.purchaseOrder.supplier?.name,
      fuelType: result.purchaseOrder.fuelProduct?.fuelType,
      fuelBrand: result.purchaseOrder.fuelProduct?.brand,
    };

    return NextResponse.json({ purchaseOrder: safePO }, { status: 201 });
  } catch (error) {
    console.error("PurchaseOrders POST Error:", error);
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
    const { id, quantity, unitCost, paidAmount } = data;

    if (!id) return NextResponse.json({ message: "Missing PO ID" }, { status: 400 });

    const newQuantity = Number(quantity);
    const newUnitCost = Number(unitCost);
    const newPaidAmount = Number(paidAmount);
    const newTotalCost = newQuantity * newUnitCost;

    if (newQuantity <= 0) return NextResponse.json({ message: "Invalid quantity" }, { status: 400 });

    let newPaymentStatus = "not_paid";
    if (newPaidAmount >= newTotalCost && newTotalCost > 0) newPaymentStatus = "full_paid";
    else if (newPaidAmount > 0) newPaymentStatus = "partial";

    const result = await prisma.$transaction(async (tx) => {
      const originalPO = await tx.purchaseOrder.findFirst({
        where: { id, businessId: session.businessId },
      });

      if (!originalPO) throw new Error("Purchase Order not found");

      const oldQuantity = Number(originalPO.quantity);
      const oldTotalCost = Number(originalPO.totalCost);
      const oldPaidAmount = Number(originalPO.paidAmount);
      const oldUnpaidAmount = oldTotalCost - oldPaidAmount;
      
      const newUnpaidAmount = newTotalCost - newPaidAmount;

      const quantityDiff = newQuantity - oldQuantity;

      // 1. Check for negative stock
      if (quantityDiff < 0) {
        const product = await tx.fuelProduct.findUnique({
           where: { id: originalPO.fuelProductId }
        });
        if (Number(product.currentStock) + quantityDiff < 0) {
           throw new Error("Cannot reduce quantity: Stock would become negative.");
        }
      }

      // 2. Adjust Product Stock
      await tx.fuelProduct.update({
        where: { id: originalPO.fuelProductId },
        data: { 
          currentStock: { increment: quantityDiff },
          unitCostIqd: newUnitCost
        },
      });

      // 3. Adjust Supplier Debt
      const debtDiff = newUnpaidAmount - oldUnpaidAmount;
      if (debtDiff !== 0) {
        await tx.supplier.update({
          where: { id: originalPO.supplierId },
          data: { balanceIqd: { increment: debtDiff } },
        });
      }

      // 4. Update PO
      const updatedPO = await tx.purchaseOrder.update({
        where: { id: originalPO.id },
        data: {
          quantity: newQuantity,
          unitCost: newUnitCost,
          totalCost: newTotalCost,
          paidAmount: newPaidAmount,
          paymentStatus: newPaymentStatus,
        },
        include: {
          supplier: { select: { name: true } },
          fuelProduct: { select: { fuelType: true, brand: true, unit: true } }
        }
      });

      return updatedPO;
    }, { maxWait: 15000, timeout: 15000 });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "UPDATE_PURCHASE_ORDER",
      entityType: "PurchaseOrder",
      entityId: result.id,
      details: {
        newQuantity,
        newTotalCost,
      },
    });

    const safePO = {
      ...result,
      quantity: Number(result.quantity),
      unitCost: Number(result.unitCost),
      totalCost: Number(result.totalCost),
      paidAmount: Number(result.paidAmount),
      dateUnix: result.dateUnix ? result.dateUnix.toString() : null,
      supplierName: result.supplier?.name,
      fuelType: result.fuelProduct?.fuelType,
      fuelBrand: result.fuelProduct?.brand,
    };

    return NextResponse.json({ purchaseOrder: safePO }, { status: 200 });
  } catch (error) {
    console.error("PurchaseOrders PUT Error:", error);
    if (error.message === "Cannot reduce quantity: Stock would become negative.") {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: error.message, stack: error.stack }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getSession();
    const validRoles = ["admin", "manager", "خاوەن کار", "بەڕێوەبەر"];
    if (!session || !validRoles.includes(session.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing ID" }, { status: 400 });

    const deletedPO = await prisma.$transaction(async (tx) => {
      const originalPO = await tx.purchaseOrder.findFirst({
        where: { id, businessId: session.businessId },
      });
      if (!originalPO) return null;

      const oldQuantity = Number(originalPO.quantity);
      const oldTotalCost = Number(originalPO.totalCost);
      const oldPaidAmount = Number(originalPO.paidAmount);
      const oldUnpaidAmount = oldTotalCost - oldPaidAmount;

      // Check for negative stock
      const product = await tx.fuelProduct.findUnique({
        where: { id: originalPO.fuelProductId }
      });

      if (Number(product.currentStock) - oldQuantity < 0) {
         throw new Error("Cannot delete Purchase Order: Stock would become negative.");
      }

      // Revert Stock
      await tx.fuelProduct.update({
        where: { id: originalPO.fuelProductId },
        data: { currentStock: { decrement: oldQuantity } },
      });

      // Revert Debt
      if (oldUnpaidAmount > 0) {
        await tx.supplier.update({
          where: { id: originalPO.supplierId },
          data: { balanceIqd: { decrement: oldUnpaidAmount } },
        });
      }

      return await tx.purchaseOrder.delete({
        where: { id: originalPO.id },
      });
    }, { maxWait: 15000, timeout: 15000 });

    if (!deletedPO) return NextResponse.json({ message: "PO not found" }, { status: 404 });

    await logAction({
      businessId: session.businessId,
      userId: session.id,
      action: "DELETE_PURCHASE_ORDER",
      entityType: "PurchaseOrder",
      entityId: id,
    });

    return NextResponse.json({ message: "PO deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("PurchaseOrders DELETE Error:", error);
    if (error.message === "Cannot delete Purchase Order: Stock would become negative.") {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: error.message, stack: error.stack }, { status: 500 });
  }
}
