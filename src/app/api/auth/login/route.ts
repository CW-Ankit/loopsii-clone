import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, hasDatabaseUrl } from "@/db";
import { accounts, users } from "@/db/schema";
import {
  cookieOptions,
  createDbSession,
  findCredentialAccount,
  findUserByEmail,
  hashPassword,
  SESSION_COOKIE,
  verifyPassword,
} from "@/lib/auth";
import { ensureUserWorkspace } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const mode = String(body?.mode ?? "login");
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const name = String(body?.name ?? "").trim();
  const role = body?.role === "client" ? "client" : "freelancer";

  const meta = {
    userAgent: req.headers.get("user-agent"),
    ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  };

  try {
    // 1. One-click isolated Demo Sandbox (each tester gets their OWN private workspace!)
    if (mode === "demo") {
      const rand = crypto.randomBytes(4).toString("hex");
      const userId = `demo_${rand}`;
      const demoEmail = `demo-${rand}@demo.loopsii.local`;
      const demoName = name || "Alex Rivera";

      if (hasDatabaseUrl) {
        const db = getDb();
        await db.insert(users).values({
          id: userId,
          name: demoName,
          email: demoEmail,
          emailVerified: true,
          role: "freelancer",
        });
      }

      const { workspaceId } = await ensureUserWorkspace({
        userId,
        name: demoName,
        email: demoEmail,
        role: "freelancer",
        workspaceName: "Demo Studio",
      });

      const session = {
        userId,
        workspaceId,
        name: demoName,
        email: demoEmail,
        role: "freelancer" as const,
        isDemo: true,
      };
      const rawToken = await createDbSession(session, meta);
      const res = NextResponse.json({ ok: true, session });
      res.cookies.set(SESSION_COOKIE, rawToken, cookieOptions());
      return res;
    }

    // 2. Real Signup (scrypt password hash + Neon DB user/account/workspace)
    if (mode === "signup") {
      if (!email || !email.includes("@")) {
        return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
      }
      if (password.length < 6) {
        return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
      }
      const displayName = name || email.split("@")[0];
      const userId = `usr_${crypto.randomBytes(10).toString("hex")}`;

      if (hasDatabaseUrl) {
        const existing = await findUserByEmail(email);
        if (existing) {
          return NextResponse.json(
            { error: "An account with this email already exists. Try logging in." },
            { status: 409 }
          );
        }
        const db = getDb();
        await db.insert(users).values({
          id: userId,
          name: displayName,
          email,
          emailVerified: false,
          role,
        });
        await db.insert(accounts).values({
          id: `acc_${crypto.randomBytes(10).toString("hex")}`,
          userId,
          accountId: userId,
          providerId: "credential",
          password: hashPassword(password),
        });
      }

      const { workspaceId } = await ensureUserWorkspace({
        userId,
        name: displayName,
        email,
        role,
      });

      const session = {
        userId,
        workspaceId,
        name: displayName,
        email,
        role: role as "freelancer" | "client",
        isDemo: false,
      };
      const rawToken = await createDbSession(session, meta);
      const res = NextResponse.json({ ok: true, session }, { status: 201 });
      res.cookies.set(SESSION_COOKIE, rawToken, cookieOptions());
      return res;
    }

    // 3. Real Login (verifies scrypt password hash against Neon `accounts`)
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    if (!hasDatabaseUrl) {
      const userId = `usr_${crypto.createHash("sha256").update(email).digest("hex").slice(0, 10)}`;
      const { workspaceId } = await ensureUserWorkspace({
        userId,
        name: email.split("@")[0],
        email,
        role,
      });
      const session = { userId, workspaceId, name: email.split("@")[0], email, role: role as "freelancer" | "client", isDemo: false };
      const rawToken = await createDbSession(session, meta);
      const res = NextResponse.json({ ok: true, session });
      res.cookies.set(SESSION_COOKIE, rawToken, cookieOptions());
      return res;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    const account = await findCredentialAccount(user.id);
    if (!account?.password || !verifyPassword(password, account.password)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const { workspaceId } = await ensureUserWorkspace({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role === "client" ? "client" : "freelancer",
    });

    const session = {
      userId: user.id,
      workspaceId,
      name: user.name,
      email: user.email,
      role: (user.role === "client" ? "client" : "freelancer") as "freelancer" | "client",
      isDemo: user.email.endsWith("@demo.loopsii.local"),
    };
    const rawToken = await createDbSession(session, meta);
    const res = NextResponse.json({ ok: true, session });
    res.cookies.set(SESSION_COOKIE, rawToken, cookieOptions());
    return res;
  } catch (err) {
    console.error("Auth error:", err);
    return NextResponse.json({ error: "Authentication service error." }, { status: 500 });
  }
}
