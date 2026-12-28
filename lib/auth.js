import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import crypto from "node:crypto";

import User from "@/models/users";
import connectDB from "@/db/connectDb";

export const authOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;

        if (!email || !password) {
          throw new Error("MissingCredentials");
        }

        await connectDB();

        const user = await User.findOne({ email });
        if (!user) {
          throw new Error("AccountNotFound");
        }

        if (!user.password) {
          throw new Error("UseSocialLogin");
        }

        const [salt, storedHash] = user.password.split(":");
        if (!salt || !storedHash) {
          throw new Error("InvalidPassword");
        }

        const derivedHash = crypto.scryptSync(password, salt, 64);
        const storedBuffer = Buffer.from(storedHash, "hex");

        if (
          derivedHash.length !== storedBuffer.length ||
          !crypto.timingSafeEqual(derivedHash, storedBuffer)
        ) {
          throw new Error("InvalidPassword");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          username: user.username || "",
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        if (account?.provider === "credentials") {
          return true;
        }

        if (
          account?.provider !== "google" &&
          account?.provider !== "github"
        ) {
          return false;
        }

        const email = user.email?.trim().toLowerCase();
        if (!email) {
          return "/signin?error=EmailRequired";
        }

        await connectDB();

        const existingUser = await User.findOne({ email });

        // Force new users to create an account first
        if (!existingUser) {
          const params = new URLSearchParams({
            error: "AccountNotFound",
            email,
            name: user.name || profile?.name || "",
          });
          return `/signup?${params.toString()}`;
        }

        // Sync missing avatar/name for existing users
        let changed = false;
        if (!existingUser.image) {
          existingUser.image =
            user.image || profile?.picture || profile?.avatar_url || "";
          changed = true;
        }
        if (!existingUser.name && user.name) {
          existingUser.name = user.name;
          changed = true;
        }
        if (changed) {
          await existingUser.save();
        }

        return true;
      } catch (error) {
        console.error("Sign-in error:", error);
        return "/signin?error=ServerError";
      }
    },

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.email = user.email;
        token.name = user.name;
        token.username = user.username || "";

        if (!token.username && user.email) {
          await connectDB();
          const dbUser = await User.findOne({
            email: user.email.trim().toLowerCase(),
          })
            .select("username")
            .lean();
          if (dbUser?.username) {
            token.username = dbUser.username;
          }
        }
      }

      if (trigger === "update" && session?.name) {
        token.name = session.name;
      }
      if (trigger === "update" && session?.username) {
        token.username = session.username;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email || null;
        session.user.name = token.name || session.user.name;
        session.user.username = token.username || "";
      }

      return session;
    },
  },

  pages: {
    signIn: "/signin",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};
