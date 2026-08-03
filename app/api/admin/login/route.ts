import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, checkPassword, isAdminConfigured } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD is not set on the server" },
      { status: 500 }
    );
  }

  const form = await request.formData();
  const password = form.get("password");
  const token =
    typeof password === "string" ? checkPassword(password) : null;

  if (!token) {
    return NextResponse.redirect(new URL("/admin?error=1", request.url), 303);
  }

  const response = NextResponse.redirect(new URL("/admin", request.url), 303);
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
