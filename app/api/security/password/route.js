import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import crypto from "node:crypto";
import connectDB from "@/db/connectDb";
import User from "@/models/users";

export const runtime = "nodejs";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedPassword) {
  const [salt, storedHash] = storedPassword.split(":");
  if (!salt || !storedHash) return false;

  const derivedHash = crypto.scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(storedHash, "hex");

  return (
    derivedHash.length === storedBuffer.length &&
    crypto.timingSafeEqual(derivedHash, storedBuffer)
  );
}

// GET /api/security/password — Check whether the signed-in user already has a password
export async function GET(request) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.email) {
      return NextResponse.json(
        { error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: token.email })
      .select("email password updatedAt")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      email: user.email,
      hasPassword: Boolean(user.password),
      updatedAt: user.updatedAt || null,
    });
  } catch (error) {
    console.error("Security GET error:", error);
    return NextResponse.json(
      { error: "Unable to load security settings." },
      { status: 500 }
    );
  }
}

// PATCH /api/security/password — Update or set password
export async function PATCH(request) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.email) {
      return NextResponse.json(
        { error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (newPassword.length > 128) {
      return NextResponse.json(
        { error: "Password is too long." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: token.email });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // If user already has a password, verify the current password first
    if (user.password) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Please enter your current password." },
          { status: 400 }
        );
      }

      if (!verifyPassword(currentPassword, user.password)) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }

      if (verifyPassword(newPassword, user.password)) {
        return NextResponse.json(
          { error: "New password must be different from your current password." },
          { status: 400 }
        );
      }
    }

    user.password = hashPassword(newPassword);
    await user.save();

    return NextResponse.json({
      success: true,
      hasPassword: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Password update error:", error);
    return NextResponse.json(
      { error: "Unable to update password right now." },
      { status: 500 }
    );
  }
}
