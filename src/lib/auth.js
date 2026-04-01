import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey = process.env.JWT_SECRET || "fuel-saas-very-secret-key-12345";
const key = new TextEncoder().encode(secretKey);

export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(key);
}

export async function decrypt(input) {
  try {
    const { payload } = await jwtVerify(input, key, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch (error) {
    return null;
  }
}

export async function createSession(user) {
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  
  // Create the JWT containing businessId and role
  // Do NOT pass the Javascript Date object into the payload since it breaks the 'jose' library
  const session = await encrypt({
    id: user.id,
    businessId: user.businessId,
    role: user.role,
  });

  // Save the session in an HTTPOnly cookie (secure from XSS cross-site scripting)
  cookies().set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expires,
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession() {
  const sessionCookie = cookies().get("session")?.value;
  if (!sessionCookie) return null;
  return await decrypt(sessionCookie);
}

export async function logoutSession() {
  cookies().set("session", "", {
    expires: new Date(0),
    path: "/",
  });
}
