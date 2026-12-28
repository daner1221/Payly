import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/db/connectDb";
import User from "@/models/users";

export const runtime = "nodejs";

const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getAuthenticatedEmail() {
  const session = await getServerSession(authOptions);
  return session?.user?.email?.trim().toLowerCase() || null;
}

// GET /api/profile OR GET /api/profile?checkUsername=handle
export async function GET(request) {
  try {
    const email = await getAuthenticatedEmail();

    if (!email) {
      return NextResponse.json(
        { error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const checkUsername = searchParams.get("checkUsername");

    if (checkUsername !== null) {
      const normalized = checkUsername.trim().toLowerCase();

      if (!USERNAME_REGEX.test(normalized)) {
        return NextResponse.json({
          available: false,
          reason: "Use 3–30 lowercase letters, numbers, or underscores.",
        });
      }

      const taken = await User.findOne({
        username: { $regex: `^${escapeRegex(normalized)}$`, $options: "i" },
        email: { $ne: email },
      })
        .select("_id")
        .lean();

      return NextResponse.json({
        available: !taken,
        reason: taken ? "This Payly ID is already taken." : "Available",
      });
    }

    const user = await User.findOne({ email }).lean();

    if (!user) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      name: user.name || "",
      username: user.username || "",
      image: user.image || "",
      phone: user.phone || "",
      bio: user.bio || "",
      email: user.email,
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { error: "Unable to load your profile." },
      { status: 500 }
    );
  }
}

// PATCH /api/profile
export async function PATCH(request) {
  try {
    const email = await getAuthenticatedEmail();

    if (!email) {
      return NextResponse.json(
        { error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const username =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";
    const image = typeof body.image === "string" ? body.image.trim() : "";
    const phone =
      typeof body.phone === "string"
        ? body.phone.replace(/\D/g, "").slice(-10)
        : "";
    const bio = typeof body.bio === "string" ? body.bio.trim() : "";

    if (!name || name.length > 80) {
      return NextResponse.json(
        { error: "Enter a name between 1 and 80 characters." },
        { status: 400 }
      );
    }

    if (!USERNAME_REGEX.test(username)) {
      return NextResponse.json(
        {
          error:
            "Payly ID must be 3–30 characters (lowercase letters, numbers, or underscores).",
        },
        { status: 400 }
      );
    }

    if (phone && !PHONE_REGEX.test(phone)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (bio.length > 120) {
      return NextResponse.json(
        { error: "Bio must be 120 characters or fewer." },
        { status: 400 }
      );
    }

    // Validate either a compressed device upload OR a standard HTTP/HTTPS image URL
    if (image) {
      if (image.startsWith("data:")) {
        if (!DATA_IMAGE_REGEX.test(image) || image.length > 150000) {
          return NextResponse.json(
            {
              error:
                "Uploaded photo is too large or unsupported. Please try another image.",
            },
            { status: 400 }
          );
        }
      } else {
        if (image.length > 512) {
          return NextResponse.json(
            { error: "Image URL must be under 512 characters." },
            { status: 400 }
          );
        }

        try {
          const parsedUrl = new URL(image);
          if (
            parsedUrl.protocol !== "https:" &&
            parsedUrl.protocol !== "http:"
          ) {
            throw new Error("Invalid protocol");
          }
        } catch {
          return NextResponse.json(
            { error: "Enter a valid HTTP or HTTPS image URL." },
            { status: 400 }
          );
        }
      }
    }

    await connectDB();

    const existingUser = await User.findOne({
      username: { $regex: `^${escapeRegex(username)}$`, $options: "i" },
      email: { $ne: email },
    }).lean();

    if (existingUser) {
      return NextResponse.json(
        { error: "That Payly ID is already taken." },
        { status: 409 }
      );
    }

    const user = await User.findOneAndUpdate(
      { email },
      { $set: { name, username, image, phone, bio } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile updated successfully.",
      user: {
        name: user.name,
        username: user.username,
        image: user.image || "",
        phone: user.phone || "",
        bio: user.bio || "",
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { error: "That Payly ID is already taken." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to save your profile." },
      { status: 500 }
    );
  }
}
