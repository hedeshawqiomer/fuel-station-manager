import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";

export async function GET(req) {
  try {
    // 1. Verify and decrypt the HTTPOnly cookie
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
    }

    // 2. Fetch the latest user profile and their Business details from DB
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: {
        business: true,
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User no longer exists" }, { status: 401 });
    }

    // 3. Strip sensitive data and flatten business mappings for the UI
    const { passwordHash, business, ...basicUser } = user;
    const safeUser = {
      ...basicUser,
      address: business?.address,
      phone: business?.phone,
      businessId: business?.id,
    };

    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (error) {
    console.error("Session Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    const updateData = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email;
    if (data.role) updateData.role = data.role;

    // Update current User Profile safely
    const updatedUser = await prisma.user.update({
      where: { id: session.id },
      data: updateData
    });

    // Update connected Business Profile
    const updatedBusiness = await prisma.business.update({
      where: { id: session.businessId },
      data: {
        address: data.address || null,
        phone: data.phone || null,
      }
    });

    const { passwordHash, ...basicUser } = updatedUser;
    const safeUser = { 
      ...basicUser, 
      address: updatedBusiness?.address,
      phone: updatedBusiness?.phone,
      businessId: updatedBusiness?.id,
    };
    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (error) {
    console.error("Auth PUT Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
