import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { createSession } from "../../../../lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { message: "تکایە ئیمەیڵ و وشەی تێپەڕ بنووسە" },
        { status: 400 }
      );
    }

    // 1. Find user (including the Business information)
    const user = await prisma.user.findUnique({
      where: { email },
      include: { business: true },
    });

    if (!user) {
      return NextResponse.json(
        { message: "ئیمەیڵ یان وشەی تێپەڕ هەڵەیە" },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { message: "هەژمارەکەت ناچالاک کراوە، تکایە پەیوەندی بە بەڕێوەبەرەوە بکە" },
        { status: 403 }
      );
    }

    // 2. Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "ئیمەیڵ یان وشەی تێپەڕ هەڵەیە" },
        { status: 401 }
      );
    }

    // 3. Create HTTP-Only Cookie Session
    await createSession(user);

    // 4. Return user profile (exclude passwordHash)
    const { passwordHash, ...userProfile } = user;
    
    return NextResponse.json(
      { 
        message: "چوونەژوورەوە سەرکەوتوو بوو", 
        user: userProfile 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { message: "کێشەیەک لە سێرڤەر ڕوویدا، تکایە پەیوەندی ئینتەرنێت بپشکنە یان دواتر هەوڵبدەرەوە" },
      { status: 500 }
    );
  }
}
