import { NextResponse } from "next/server";
import crypto from "node:crypto";
import connectDB from "@/db/connectDb";
import User from "@/models/users";

export const runtime = "nodejs";

const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const username = String(body.username || "")
      .trim()
      .toLowerCase()
      .replace(/^@/, "");
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || !username || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    if (!USERNAME_REGEX.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–30 characters using only lowercase letters, numbers, or underscores.",
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    await connectDB();

    const existingEmail = await User.findOne({ email }).lean();
    if (existingEmail) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const existingUsername = await User.findOne({ username }).lean();
    if (existingUsername) {
      return NextResponse.json(
        { error: "That Payly handle is already taken. Try another one." },
        { status: 409 }
      );
    }

    await User.create({
      name,
      username,
      email,
      password: hashPassword(password),
      walletBalance: 0,
    });

    return NextResponse.json(
      { success: true, message: "Account created successfully!" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Email or username is already registered." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
