import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth({
  // ========================================
  // SESSION
  // ========================================

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  // ========================================
  // PROVIDERS
  // ========================================

  providers: [
    // ======================================
    // GOOGLE
    // ======================================

    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),

    // ======================================
    // CREDENTIALS
    // ======================================

    Credentials({
      name: "credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email
                .trim()
                .toLowerCase()
            : "";

        const password =
          typeof credentials?.password === "string"
            ? credentials.password
            : "";

        if (!email || !password) {
          return null;
        }

        await connectDB();

        const user = await User.findOne({
          email,
        })
          .select("+passwordHash")
          .lean();

        // ====================================
        // USER VALIDATION
        // ====================================

        if (
          !user ||
          !user.isActive ||
          !user.passwordHash
        ) {
          return null;
        }

        // ====================================
        // PASSWORD CHECK
        // ====================================

        const passwordValid =
          await bcrypt.compare(
            password,
            user.passwordHash
          );

        if (!passwordValid) {
          return null;
        }

        // ====================================
        // LAST LOGIN
        // ====================================

        await User.updateOne(
          {
            _id: user._id,
          },
          {
            $set: {
              lastLoginAt: new Date(),
            },
          }
        );

        // ====================================
        // IMPORTANT
        // Always return MongoDB _id
        // ====================================

        return {
          id: user._id.toString(),

          name:
            user.name || "",

          email:
            user.email,

          image:
            user.image || null,
        };
      },
    }),
  ],

  // ========================================
  // CALLBACKS
  // ========================================

  callbacks: {
    // ======================================
    // SIGN IN
    // ======================================

    async signIn({
      user,
      account,
      profile,
    }) {
      // ====================================
      // GOOGLE LOGIN
      // ====================================

      if (account?.provider === "google") {
        if (
          !user?.email ||
          !profile
        ) {
          return false;
        }

        const email =
          user.email
            .trim()
            .toLowerCase();

        // Google should provide
        // a verified email.
        if (
          profile.email_verified !== true
        ) {
          return false;
        }

        await connectDB();

        const existingUser =
          await User.findOne({
            email,
          });

        // ====================================
        // NEW GOOGLE USER
        // ====================================

        if (!existingUser) {
          await User.create({
            name:
              user.name || "",

            email,

            image:
              user.image || null,

            googleId:
              account.providerAccountId,

            emailVerified:
              new Date(),

            lastLoginAt:
              new Date(),

            isActive: true,
          });

          return true;
        }

        // ====================================
        // BLOCKED / INACTIVE USER
        // ====================================

        if (!existingUser.isActive) {
          return false;
        }

        // ====================================
        // EXISTING GOOGLE-LINKED ACCOUNT
        // ====================================

        if (
          existingUser.googleId &&
          existingUser.googleId ===
            account.providerAccountId
        ) {
          await User.updateOne(
            {
              _id: existingUser._id,
            },
            {
              $set: {
                lastLoginAt:
                  new Date(),

                image:
                  user.image ||
                  existingUser.image,
              },
            }
          );

          return true;
        }

        // ====================================
        // SAME EMAIL BUT DIFFERENT ACCOUNT
        // ====================================

        // Do NOT automatically link.
        return "/login?error=AccountLinkRequired";
      }

      // ====================================
      // CREDENTIALS LOGIN
      // ======================================

      return true;
    },

    // ======================================
    // JWT
    // ======================================

    async jwt({
      token,
      user,
      account,
    }) {
      // ====================================
      // FIRST LOGIN
      // ====================================

      if (user) {
        /*
         * Credentials provider already returns
         * MongoDB _id.
         */
        if (
          account?.provider ===
          "credentials"
        ) {
          token.userId = user.id;
        }

        /*
         * Google provider can give Auth.js
         * provider ID instead of MongoDB _id.
         *
         * Therefore resolve the real MongoDB
         * user from email.
         */
        if (
          account?.provider ===
          "google"
        ) {
          if (user.email) {
            await connectDB();

            const dbUser =
              await User.findOne({
                email:
                  user.email
                    .trim()
                    .toLowerCase(),
              })
                .select("_id")
                .lean();

            if (dbUser) {
              token.userId =
                dbUser._id.toString();
            }
          }
        }

        // Store email as an additional
        // stable lookup reference.
        if (user.email) {
          token.email =
            user.email
              .trim()
              .toLowerCase();
        }
      }

      // ====================================
      // CANONICAL USER ID RECOVERY
      // ====================================

      /*
       * If token already exists but userId
       * is missing/stale, resolve it from
       * MongoDB using the email.
       *
       * This also helps recover sessions
       * created by older auth configuration.
       */

      if (
        token.email &&
        (!token.userId ||
          typeof token.userId !==
            "string")
      ) {
        await connectDB();

        const dbUser =
          await User.findOne({
            email:
              String(token.email)
                .trim()
                .toLowerCase(),
          })
            .select("_id")
            .lean();

        if (dbUser) {
          token.userId =
            dbUser._id.toString();
        }
      }

      return token;
    },

    // ======================================
    // SESSION
    // ======================================

    async session({
      session,
      token,
    }) {
      if (session.user) {
        /*
         * IMPORTANT:
         * session.user.id must always be
         * MongoDB User._id.
         */

        session.user.id =
          token.userId || null;

        if (token.email) {
          session.user.email =
            token.email;
        }
      }

      return session;
    },
  },

  // ========================================
  // CUSTOM PAGES
  // ========================================

  pages: {
    signIn: "/login",
  },
});
